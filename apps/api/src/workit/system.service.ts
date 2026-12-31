import * as fs from "node:fs";
import * as path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { invalidateWorkitContextCache } from "./workit.service";

export interface AuditLogQuery {
  q?: string;
  action?: string;
  entityName?: string;
  actorUserId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}

export interface BackupPayload {
  schemaVersion: string;
  exportedAt: string;
  organizationId: string;
  organizationName: string;
  tableCounts: Record<string, number>;
  tables: Record<string, any[]>;
}

export interface GeneralSettings {
  // 1. Thông tin Doanh nghiệp & Pháp lý
  companyName: string;
  shortBrandName: string;
  taxCode: string;
  address: string;
  workshopAddress: string;
  phone: string;
  bankAccount: string;
  bankAccountNo?: string;
  bankCode?: string;
  bankName?: string;
  bankBranch?: string;
  defaultInvoiceSeries: string;
  // 2. Cơ cấu Nhân sự ký chứng từ
  directorName: string;
  directorTitle: string;
  chiefAccountantName: string;
  preparerName: string;
  purchasingOfficerName: string;
  accountingCertNo: string;
  accountingFirmName: string;
  // 3. Định mức Vận hành, Giá thành & Thuế
  targetUnitCostPerKg: number;
  oilDensityKgPerLiter: number;
  targetYieldMinPct: number;
  targetYieldMaxPct: number;
  citRatePct: number;
  nonCashThresholdVnd: number;
  updatedAt?: string;
}

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  companyName: "CÔNG TY TNHH PHÚ HẢI OIL",
  shortBrandName: "PHÚ HẢI OIL",
  taxCode: "1300999888",
  address: "Ấp Tân Phú, Xã Sơn Định, Huyện Chợ Lách, Tỉnh Bến Tre",
  workshopAddress: "Xưởng ép dầu dừa Chợ Lách, Bến Tre",
  phone: "0275.3871.888",
  bankAccount: "102874920184 — Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank) CN Bến Tre",
  bankAccountNo: "102874920184",
  bankCode: "VCB",
  bankName: "Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)",
  bankBranch: "CN Bến Tre",
  defaultInvoiceSeries: "C26TPH",
  directorName: "Nguyễn Văn Đạt",
  directorTitle: "Giám đốc / Quản đốc Xưởng",
  chiefAccountantName: "",
  preparerName: "Kế toán tổng hợp",
  purchasingOfficerName: "Phụ trách thu mua xưởng",
  accountingCertNo: "",
  accountingFirmName: "",
  targetUnitCostPerKg: 21500,
  oilDensityKgPerLiter: 0.915,
  targetYieldMinPct: 20,
  targetYieldMaxPct: 23,
  citRatePct: 20,
  nonCashThresholdVnd: 5000000
};

@Injectable()
export class SystemService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SystemService.name);
  private schedulerTimer: NodeJS.Timeout | null = null;
  private isAutoBackupRunning = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.schedulerTimer = setInterval(() => {
      void this.checkAndRunScheduledBackup();
    }, 60 * 1000);
  }

  onModuleDestroy() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private getBackupDir(): string {
    const cwd = process.cwd();
    const repoRoot = cwd.endsWith(path.join("apps", "api"))
      ? path.resolve(cwd, "..", "..")
      : cwd;
    const dir = path.resolve(repoRoot, "backups");
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  private defaultContextCache: { value: { organization: any; user: any }; expiresAt: number } | null = null;
  private readonly contextCacheTtlMs = 5 * 60_000;

  private invalidateContextCaches() {
    this.defaultContextCache = null;
    invalidateWorkitContextCache();
  }

  private async ensureDefaultContext() {
    const now = Date.now();
    if (this.defaultContextCache && this.defaultContextCache.expiresAt > now) {
      return this.defaultContextCache.value;
    }

    let organization = await this.prisma.organization.findFirst({
      where: { code: "DEFAULT" }
    });
    if (!organization) {
      organization = await this.prisma.organization.findFirst({
        orderBy: { createdAt: "asc" }
      });
    }
    if (!organization) {
      throw new NotFoundException("Chưa có dữ liệu tổ chức mặc định.");
    }

    const user =
      (await this.prisma.user.findFirst({
        where: { organizationId: organization.id, username: "admin1" }
      })) ??
      (await this.prisma.user.findFirst({
        where: { organizationId: organization.id },
        orderBy: { createdAt: "asc" }
      }));

    const result = { organization, user };
    this.defaultContextCache = { value: result, expiresAt: now + this.contextCacheTtlMs };
    return result;
  }

  // =========================================================================
  // 1. AUDIT TRAIL (QUERY & EXPORT)
  // =========================================================================

  async listAuditLogs(query: AuditLogQuery) {
    const context = await this.ensureDefaultContext();
    const page = Math.max(1, Number(query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize || 20)));

    const where: any = {
      organizationId: context.organization.id
    };

    if (query.action && query.action !== "ALL") {
      where.action = query.action;
    }
    if (query.entityName && query.entityName !== "ALL") {
      where.entityName = query.entityName;
    }
    if (query.actorUserId && query.actorUserId !== "ALL") {
      where.actorUserId = query.actorUserId;
    }
    if (query.fromDate || query.toDate) {
      where.createdAt = {};
      if (query.fromDate) {
        where.createdAt.gte = new Date(`${query.fromDate}T00:00:00.000Z`);
      }
      if (query.toDate) {
        where.createdAt.lte = new Date(`${query.toDate}T23:59:59.999Z`);
      }
    }
    if (query.q && query.q.trim() !== "") {
      const term = query.q.trim();
      where.OR = [
        { entityId: { contains: term } },
        { action: { contains: term } },
        { entityName: { contains: term } },
        { before_data: { contains: term } },
        { after_data: { contains: term } },
        { users: { fullName: { contains: term } } },
        { users: { username: { contains: term } } }
      ];
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [total, items, todayCount, distinctEntities, distinctActions, orgUsers] = await Promise.all([
      this.prisma.auditEvent.count({ where }),
      this.prisma.auditEvent.findMany({
        where,
        include: {
          users: {
            select: { id: true, username: true, fullName: true }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.auditEvent.count({
        where: {
          organizationId: context.organization.id,
          createdAt: { gte: todayStart }
        }
      }),
      this.prisma.auditEvent.findMany({
        where: { organizationId: context.organization.id },
        distinct: ["entityName"],
        select: { entityName: true }
      }),
      this.prisma.auditEvent.findMany({
        where: { organizationId: context.organization.id },
        distinct: ["action"],
        select: { action: true }
      }),
      this.prisma.user.findMany({
        where: { organizationId: context.organization.id },
        select: { id: true, username: true, fullName: true }
      })
    ]);

    return {
      items: items.map((e) => ({
        id: e.id,
        action: e.action,
        entityName: e.entityName,
        entityId: e.entityId,
        beforeData: this.safeParseJson(e.before_data),
        afterData: this.safeParseJson(e.after_data),
        beforeRaw: e.before_data,
        afterRaw: e.after_data,
        ipAddress: e.ipAddress,
        userAgent: e.user_agent,
        requestId: e.request_id,
        createdAt: e.createdAt.toISOString(),
        actor: e.users
          ? {
              id: e.users.id,
              username: e.users.username,
              fullName: e.users.fullName
            }
          : { id: null, username: "system", fullName: "Hệ thống" }
      })),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize))
      },
      summary: {
        todayCount,
        totalEvents: total,
        entityNames: distinctEntities.map((x) => x.entityName).sort(),
        actions: distinctActions.map((x) => x.action).sort(),
        actors: orgUsers.map((u) => ({
          id: u.id,
          username: u.username,
          fullName: u.fullName
        }))
      }
    };
  }

  async exportAuditLogsCsv(query: AuditLogQuery): Promise<{ fileName: string; content: string }> {
    const res = await this.listAuditLogs({ ...query, page: 1, pageSize: 2000 });
    const escapeCsv = (val: unknown) => {
      const str = val === null || val === undefined ? "" : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };

    const header = [
      "Thời gian",
      "Người thực hiện",
      "Tài khoản",
      "Hành động",
      "Phân hệ / Bảng",
      "Mã đối tượng",
      "IP",
      "Dữ liệu trước",
      "Dữ liệu sau"
    ].join(",");

    const rows = res.items.map((item) =>
      [
        escapeCsv(item.createdAt),
        escapeCsv(item.actor.fullName),
        escapeCsv(item.actor.username),
        escapeCsv(item.action),
        escapeCsv(item.entityName),
        escapeCsv(item.entityId),
        escapeCsv(item.ipAddress ?? ""),
        escapeCsv(item.beforeRaw ?? ""),
        escapeCsv(item.afterRaw ?? "")
      ].join(",")
    );

    const dateTag = new Date().toISOString().slice(0, 10);
    return {
      fileName: `audit-log-${dateTag}.csv`,
      content: "\uFEFF" + [header, ...rows].join("\r\n")
    };
  }

  private safeParseJson(raw: string | null): unknown {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  // =========================================================================
  // 2. BACKUP & RESTORE ENGINE
  // =========================================================================

  async listBackups() {
    const context = await this.ensureDefaultContext();
    const snapshots = await this.prisma.backupSnapshot.findMany({
      where: { organizationId: context.organization.id },
      orderBy: { createdAt: "desc" }
    });

    const totalBytes = snapshots.reduce((sum, s) => sum + (s.sizeBytes || 0), 0);

    return {
      items: snapshots.map((s) => ({
        id: s.id,
        fileName: s.fileName,
        format: s.format,
        triggerType: s.triggerType,
        sizeBytes: s.sizeBytes,
        checksumSha256: s.checksumSha256,
        tableCounts: this.safeParseJson(s.tableCounts) as Record<string, number> | null,
        status: s.status,
        notes: s.notes,
        fileExists: fs.existsSync(s.filePath),
        createdAt: s.createdAt.toISOString()
      })),
      summary: {
        totalCount: snapshots.length,
        totalBytes,
        latestBackupAt: snapshots[0]?.createdAt.toISOString() ?? null
      }
    };
  }

  async createBackup(input?: {
    triggerType?: "MANUAL" | "SCHEDULED" | "PRE_RESTORE";
    notes?: string;
  }) {
    const context = await this.ensureDefaultContext();
    const orgId = context.organization.id;
    const triggerType = input?.triggerType || "MANUAL";

    // Export all organization-scoped data
    const [
      accounts,
      customers,
      suppliers,
      cashBooks,
      productionBatches,
      vouchers,
      approvalInstances,
      attachmentFiles,
      bankStatements,
      warehouses,
      unitsOfMeasure,
      itemCategories,
      items,
      bankAccounts,
      fixedAssets,
      employees,
      contracts,
      costItems,
      inventoryDocuments,
      inventoryBalances,
      journalEntries,
      prepaidExpenses,
      depreciationRuns
    ] = await Promise.all([
      this.prisma.account.findMany({ where: { organizationId: orgId } }),
      this.prisma.customer.findMany({ where: { organizationId: orgId } }),
      this.prisma.supplier.findMany({ where: { organizationId: orgId } }),
      this.prisma.cashBook.findMany({ where: { organizationId: orgId } }),
      this.prisma.productionBatch.findMany({ where: { organizationId: orgId } }),
      this.prisma.voucher.findMany({ where: { organizationId: orgId } }),
      this.prisma.approvalInstance.findMany({ where: { organization_id: orgId } }),
      this.prisma.attachmentFile.findMany({ where: { organization_id: orgId } }),
      this.prisma.bankStatement.findMany({ where: { organizationId: orgId } }),
      this.prisma.warehouses.findMany({ where: { organization_id: orgId } }),
      this.prisma.units_of_measure.findMany({ where: { organization_id: orgId } }),
      this.prisma.item_categories.findMany({ where: { organization_id: orgId } }),
      this.prisma.items.findMany({ where: { organization_id: orgId } }),
      this.prisma.bank_accounts.findMany({ where: { organization_id: orgId } }),
      this.prisma.fixed_assets.findMany({ where: { organization_id: orgId } }),
      this.prisma.employees.findMany({ where: { organization_id: orgId } }),
      this.prisma.contracts.findMany({ where: { organization_id: orgId } }),
      this.prisma.cost_items.findMany({ where: { organization_id: orgId } }),
      this.prisma.inventory_documents.findMany({ where: { organization_id: orgId } }),
      this.prisma.inventory_balances.findMany({ where: { organization_id: orgId } }),
      this.prisma.journal_entries.findMany({ where: { organization_id: orgId } }),
      this.prisma.prepaid_expenses.findMany({ where: { organization_id: orgId } }),
      this.prisma.depreciation_runs.findMany({ where: { organization_id: orgId } })
    ]);

    const fixedAssetIds = fixedAssets.map((f) => f.id);
    const voucherIds = vouchers.map((v) => v.id);
    const approvalIds = approvalInstances.map((a) => a.id);
    const statementIds = bankStatements.map((s) => s.id);
    const invDocIds = inventoryDocuments.map((d) => d.id);
    const journalIds = journalEntries.map((j) => j.id);
    const prepaidIds = prepaidExpenses.map((p) => p.id);
    const deprRunIds = depreciationRuns.map((r) => r.id);

    const [
      assetMovements,
      voucherLines,
      approvalActions,
      bankStatementLines,
      inventoryDocumentLines,
      journalEntryLines,
      prepaidAllocations,
      depreciationLines
    ] = await Promise.all([
      fixedAssetIds.length ? this.prisma.asset_movements.findMany({ where: { asset_id: { in: fixedAssetIds } } }) : [],
      voucherIds.length ? this.prisma.voucherLine.findMany({ where: { voucherId: { in: voucherIds } } }) : [],
      approvalIds.length ? this.prisma.approvalAction.findMany({ where: { approvalInstanceId: { in: approvalIds } } }) : [],
      statementIds.length ? this.prisma.bankStatementLine.findMany({ where: { statement_id: { in: statementIds } } }) : [],
      invDocIds.length ? this.prisma.inventory_document_lines.findMany({ where: { inventory_document_id: { in: invDocIds } } }) : [],
      journalIds.length ? this.prisma.journal_entry_lines.findMany({ where: { journal_entry_id: { in: journalIds } } }) : [],
      prepaidIds.length ? this.prisma.prepaid_allocations.findMany({ where: { prepaid_expense_id: { in: prepaidIds } } }) : [],
      deprRunIds.length ? this.prisma.depreciation_lines.findMany({ where: { depreciation_run_id: { in: deprRunIds } } }) : []
    ]);

    const tables: Record<string, any[]> = {
      accounts,
      customers,
      suppliers,
      cashBooks,
      warehouses,
      units_of_measure: unitsOfMeasure,
      item_categories: itemCategories,
      items,
      bank_accounts: bankAccounts,
      fixed_assets: fixedAssets,
      asset_movements: assetMovements,
      employees,
      contracts,
      cost_items: costItems,
      productionBatches,
      vouchers,
      voucherLines,
      attachmentFiles,
      approvalInstances,
      approvalActions,
      bankStatements,
      bankStatementLines,
      inventory_documents: inventoryDocuments,
      inventory_document_lines: inventoryDocumentLines,
      inventory_balances: inventoryBalances,
      journal_entries: journalEntries,
      journal_entry_lines: journalEntryLines,
      prepaid_expenses: prepaidExpenses,
      prepaid_allocations: prepaidAllocations,
      depreciation_runs: depreciationRuns,
      depreciation_lines: depreciationLines
    };

    const tableCounts: Record<string, number> = {};
    for (const [key, rows] of Object.entries(tables)) {
      tableCounts[key] = rows.length;
    }

    const payload: BackupPayload = {
      schemaVersion: "1.0",
      exportedAt: new Date().toISOString(),
      organizationId: orgId,
      organizationName: context.organization.name,
      tableCounts,
      tables
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const buffer = Buffer.from(jsonString, "utf8");
    const checksumSha256 = createHash("sha256").update(buffer).digest("hex");

    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const fileName = `daudua-backup-${triggerType.toLowerCase()}-${stamp}.json`;
    const filePath = path.join(this.getBackupDir(), fileName);
    fs.writeFileSync(filePath, buffer);

    const snapshot = await this.prisma.$transaction(async (tx) => {
      const created = await tx.backupSnapshot.create({
        data: {
          id: randomUUID(),
          organizationId: orgId,
          fileName,
          filePath,
          format: "JSON",
          triggerType,
          sizeBytes: buffer.byteLength,
          checksumSha256,
          tableCounts: JSON.stringify(tableCounts),
          status: "COMPLETED",
          createdByUserId: context.user?.id ?? null,
          notes: input?.notes || (triggerType === "SCHEDULED" ? "Sao lưu tự động theo lịch" : "Sao lưu thủ công"),
          createdAt: new Date()
        }
      });

      await tx.auditEvent.create({
        data: {
          id: randomUUID(),
          organizationId: orgId,
          actorUserId: context.user?.id ?? null,
          action: "BACKUP_CREATED",
          entityName: "BackupSnapshot",
          entityId: created.id,
          before_data: null,
          after_data: JSON.stringify({
            fileName,
            triggerType,
            sizeBytes: buffer.byteLength,
            checksumSha256
          }),
          ipAddress: "127.0.0.1",
          user_agent: triggerType === "SCHEDULED" ? "system-scheduler" : "web-admin",
          request_id: randomUUID(),
          createdAt: new Date()
        }
      });

      return created;
    });

    await this.applyRetentionPolicy(orgId);

    return {
      id: snapshot.id,
      fileName: snapshot.fileName,
      format: snapshot.format,
      triggerType: snapshot.triggerType,
      sizeBytes: snapshot.sizeBytes,
      checksumSha256: snapshot.checksumSha256,
      tableCounts,
      status: snapshot.status,
      notes: snapshot.notes,
      createdAt: snapshot.createdAt.toISOString()
    };
  }

  private async applyRetentionPolicy(organizationId: string) {
    const config = await this.prisma.backupScheduleConfig.findUnique({
      where: { organizationId }
    });
    const retentionCount = Math.max(1, config?.retentionCount ?? 14);

    const all = await this.prisma.backupSnapshot.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });

    if (all.length <= retentionCount) return;

    const toDelete = all.slice(retentionCount);
    for (const old of toDelete) {
      try {
        if (fs.existsSync(old.filePath)) {
          fs.unlinkSync(old.filePath);
        }
      } catch (err) {
        this.logger.warn(`Không thể xóa file backup cũ ${old.filePath}: ${String(err)}`);
      }
    }

    await this.prisma.backupSnapshot.deleteMany({
      where: {
        id: { in: toDelete.map((x) => x.id) }
      }
    });
  }

  async getBackupFile(id: string): Promise<{ absolutePath: string; fileName: string }> {
    const context = await this.ensureDefaultContext();
    const snapshot = await this.prisma.backupSnapshot.findFirst({
      where: { id, organizationId: context.organization.id }
    });
    if (!snapshot) {
      throw new NotFoundException("Không tìm thấy bản sao lưu.");
    }
    if (!fs.existsSync(snapshot.filePath)) {
      throw new NotFoundException("Tệp sao lưu không còn tồn tại trên đĩa.");
    }
    return {
      absolutePath: snapshot.filePath,
      fileName: snapshot.fileName
    };
  }

  async deleteBackup(id: string) {
    const context = await this.ensureDefaultContext();
    const snapshot = await this.prisma.backupSnapshot.findFirst({
      where: { id, organizationId: context.organization.id }
    });
    if (!snapshot) {
      throw new NotFoundException("Không tìm thấy bản sao lưu.");
    }

    if (fs.existsSync(snapshot.filePath)) {
      fs.unlinkSync(snapshot.filePath);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.backupSnapshot.delete({ where: { id: snapshot.id } });
      await tx.auditEvent.create({
        data: {
          id: randomUUID(),
          organizationId: context.organization.id,
          actorUserId: context.user?.id ?? null,
          action: "BACKUP_DELETED",
          entityName: "BackupSnapshot",
          entityId: snapshot.id,
          before_data: JSON.stringify({ fileName: snapshot.fileName, checksumSha256: snapshot.checksumSha256 }),
          after_data: null,
          ipAddress: "127.0.0.1",
          user_agent: "web-admin",
          request_id: randomUUID(),
          createdAt: new Date()
        }
      });
    });

    return { deleted: true, id };
  }

  async restoreFromBackupId(id: string) {
    const context = await this.ensureDefaultContext();
    const snapshot = await this.prisma.backupSnapshot.findFirst({
      where: { id, organizationId: context.organization.id }
    });
    if (!snapshot) {
      throw new NotFoundException("Không tìm thấy bản sao lưu.");
    }
    if (!fs.existsSync(snapshot.filePath)) {
      throw new NotFoundException("Tệp sao lưu không tồn tại trên máy chủ.");
    }

    const buffer = fs.readFileSync(snapshot.filePath);
    const actualChecksum = createHash("sha256").update(buffer).digest("hex");
    if (actualChecksum !== snapshot.checksumSha256) {
      throw new BadRequestException("Checksum SHA-256 không khớp — tệp sao lưu có thể đã bị hỏng.");
    }

    return this.executeRestore(buffer, `Khôi phục từ bản sao lưu ${snapshot.fileName}`, snapshot.id);
  }

  async restoreFromUploadedBuffer(buffer: Buffer, originalName: string) {
    if (!buffer || buffer.byteLength === 0) {
      throw new BadRequestException("Tệp sao lưu tải lên bị rỗng.");
    }
    return this.executeRestore(buffer, `Khôi phục từ tệp tải lên ${originalName}`, null);
  }

  private async executeRestore(buffer: Buffer, reason: string, sourceBackupId: string | null) {
    let parsed: BackupPayload;
    try {
      parsed = JSON.parse(buffer.toString("utf8")) as BackupPayload;
    } catch {
      throw new BadRequestException("Tệp sao lưu không đúng định dạng JSON hợp lệ.");
    }

    if (!parsed || parsed.schemaVersion !== "1.0" || !parsed.tables) {
      throw new BadRequestException("Cấu trúc tệp sao lưu không hợp lệ hoặc sai phiên bản schema.");
    }

    const context = await this.ensureDefaultContext();
    const orgId = context.organization.id;
    if (parsed.organizationId && parsed.organizationId !== orgId) {
      throw new BadRequestException("Tệp sao lưu thuộc về tổ chức khác, không thể khôi phục.");
    }

    // Create safety PRE_RESTORE backup before overwriting data
    const preRestore = await this.createBackup({
      triggerType: "PRE_RESTORE",
      notes: `Tự động sao lưu an toàn trước khi: ${reason}`
    });

    const t = parsed.tables;
    const reviveRow = (row: Record<string, any>) => {
      const copy: Record<string, any> = {};
      for (const [k, v] of Object.entries(row)) {
        if (
          typeof v === "string" &&
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(v)
        ) {
          copy[k] = new Date(v);
        } else {
          copy[k] = v;
        }
      }
      return copy;
    };
    const reviveList = (name: string) => (Array.isArray(t[name]) ? t[name].map(reviveRow) : []);

    await this.prisma.$transaction(async (tx) => {
      // Delete existing organization-scoped data (child tables first, FK-safe order for PostgreSQL)
        const existingVouchers = await tx.voucher.findMany({ where: { organizationId: orgId }, select: { id: true } });
        const existingApprovals = await tx.approvalInstance.findMany({ where: { organization_id: orgId }, select: { id: true } });
        const existingFixedAssets = await tx.fixed_assets.findMany({ where: { organization_id: orgId }, select: { id: true } });
        const existingStatements = await tx.bankStatement.findMany({ where: { organizationId: orgId }, select: { id: true } });
        const existingInvDocs = await tx.inventory_documents.findMany({ where: { organization_id: orgId }, select: { id: true } });
        const existingJournals = await tx.journal_entries.findMany({ where: { organization_id: orgId }, select: { id: true } });
        const existingPrepaids = await tx.prepaid_expenses.findMany({ where: { organization_id: orgId }, select: { id: true } });
        const existingDeprRuns = await tx.depreciation_runs.findMany({ where: { organization_id: orgId }, select: { id: true } });

        if (existingFixedAssets.length) {
          await tx.asset_movements.deleteMany({ where: { asset_id: { in: existingFixedAssets.map((x) => x.id) } } });
        }

        if (existingVouchers.length) {
          await tx.voucherLine.deleteMany({ where: { voucherId: { in: existingVouchers.map((x) => x.id) } } });
        }
        if (existingApprovals.length) {
          await tx.approvalAction.deleteMany({ where: { approvalInstanceId: { in: existingApprovals.map((x) => x.id) } } });
        }
        if (existingStatements.length) {
          await tx.bankStatementLine.deleteMany({ where: { statement_id: { in: existingStatements.map((x) => x.id) } } });
        }
        if (existingInvDocs.length) {
          await tx.inventory_document_lines.deleteMany({ where: { inventory_document_id: { in: existingInvDocs.map((x) => x.id) } } });
        }
        if (existingJournals.length) {
          await tx.journal_entry_lines.deleteMany({ where: { journal_entry_id: { in: existingJournals.map((x) => x.id) } } });
        }
        if (existingPrepaids.length) {
          await tx.prepaid_allocations.deleteMany({ where: { prepaid_expense_id: { in: existingPrepaids.map((x) => x.id) } } });
        }
        if (existingDeprRuns.length) {
          await tx.depreciation_lines.deleteMany({ where: { depreciation_run_id: { in: existingDeprRuns.map((x) => x.id) } } });
        }

        await tx.depreciation_runs.deleteMany({ where: { organization_id: orgId } });
        await tx.prepaid_expenses.deleteMany({ where: { organization_id: orgId } });
        await tx.journal_entries.deleteMany({ where: { organization_id: orgId } });
        await tx.inventory_balances.deleteMany({ where: { organization_id: orgId } });
        await tx.inventory_documents.deleteMany({ where: { organization_id: orgId } });
        await tx.bankStatement.deleteMany({ where: { organizationId: orgId } });
        await tx.approvalInstance.deleteMany({ where: { organization_id: orgId } });
        await tx.attachmentFile.deleteMany({ where: { organization_id: orgId } });
        await tx.voucher.deleteMany({ where: { organizationId: orgId } });
        await tx.productionBatch.deleteMany({ where: { organizationId: orgId } });
        await tx.fixed_assets.deleteMany({ where: { organization_id: orgId } });
        await tx.cost_items.deleteMany({ where: { organization_id: orgId } });
        await tx.contracts.deleteMany({ where: { organization_id: orgId } });
        await tx.employees.deleteMany({ where: { organization_id: orgId } });
        await tx.bank_accounts.deleteMany({ where: { organization_id: orgId } });
        await tx.items.deleteMany({ where: { organization_id: orgId } });
        await tx.item_categories.deleteMany({ where: { organization_id: orgId } });
        await tx.units_of_measure.deleteMany({ where: { organization_id: orgId } });
        await tx.warehouses.deleteMany({ where: { organization_id: orgId } });
        await tx.cashBook.deleteMany({ where: { organizationId: orgId } });
        await tx.supplier.deleteMany({ where: { organizationId: orgId } });
        await tx.customer.deleteMany({ where: { organizationId: orgId } });
        await tx.account.deleteMany({ where: { organizationId: orgId } });

        // Re-insert in parent-to-child order
        const insertBatch = async (delegate: any, rows: any[]) => {
          if (rows.length > 0) {
            await delegate.createMany({ data: rows, skipDuplicates: true });
          }
        };

        await insertBatch(tx.account, reviveList("accounts"));
        await insertBatch(tx.customer, reviveList("customers"));
        await insertBatch(tx.supplier, reviveList("suppliers"));
        await insertBatch(tx.cashBook, reviveList("cashBooks"));
        await insertBatch(tx.warehouses, reviveList("warehouses"));
        await insertBatch(tx.units_of_measure, reviveList("units_of_measure"));
        await insertBatch(tx.item_categories, reviveList("item_categories"));
        await insertBatch(tx.items, reviveList("items"));
        await insertBatch(tx.bank_accounts, reviveList("bank_accounts"));
        await insertBatch(tx.employees, reviveList("employees"));
        await insertBatch(tx.contracts, reviveList("contracts"));
        await insertBatch(tx.cost_items, reviveList("cost_items"));
        await insertBatch(tx.fixed_assets, reviveList("fixed_assets"));
        await insertBatch(tx.asset_movements, reviveList("asset_movements"));
        await insertBatch(tx.productionBatch, reviveList("productionBatches"));
        await insertBatch(tx.voucher, reviveList("vouchers"));
        await insertBatch(tx.voucherLine, reviveList("voucherLines"));
        await insertBatch(tx.attachmentFile, reviveList("attachmentFiles"));
        await insertBatch(tx.approvalInstance, reviveList("approvalInstances"));
        await insertBatch(tx.approvalAction, reviveList("approvalActions"));
        await insertBatch(tx.bankStatement, reviveList("bankStatements"));
        await insertBatch(tx.bankStatementLine, reviveList("bankStatementLines"));
        await insertBatch(tx.inventory_documents, reviveList("inventory_documents"));
        await insertBatch(tx.inventory_document_lines, reviveList("inventory_document_lines"));
        await insertBatch(tx.inventory_balances, reviveList("inventory_balances"));
        await insertBatch(tx.journal_entries, reviveList("journal_entries"));
        await insertBatch(tx.journal_entry_lines, reviveList("journal_entry_lines"));
        await insertBatch(tx.prepaid_expenses, reviveList("prepaid_expenses"));
        await insertBatch(tx.prepaid_allocations, reviveList("prepaid_allocations"));
        await insertBatch(tx.depreciation_runs, reviveList("depreciation_runs"));
        await insertBatch(tx.depreciation_lines, reviveList("depreciation_lines"));

        await tx.auditEvent.create({
          data: {
            id: randomUUID(),
            organizationId: orgId,
            actorUserId: context.user?.id ?? null,
            action: "DATA_RESTORED",
            entityName: "BackupSnapshot",
            entityId: sourceBackupId || preRestore.id,
            before_data: JSON.stringify({ preRestoreBackupId: preRestore.id, preRestoreFile: preRestore.fileName }),
            after_data: JSON.stringify({ reason, restoredAt: new Date().toISOString(), tableCounts: parsed.tableCounts }),
            ipAddress: "127.0.0.1",
            user_agent: "web-admin",
            request_id: randomUUID(),
            createdAt: new Date()
          }
        });
    });

    this.invalidateContextCaches();

    return {
      restored: true,
      preRestoreBackup: preRestore,
      restoredTableCounts: parsed.tableCounts
    };
  }

  // =========================================================================
  // 3. BACKUP SCHEDULE CONFIGURATION
  // =========================================================================

  async getBackupSchedule() {
    const context = await this.ensureDefaultContext();
    let config = await this.prisma.backupScheduleConfig.findUnique({
      where: { organizationId: context.organization.id }
    });

    if (!config) {
      config = await this.prisma.backupScheduleConfig.create({
        data: {
          id: randomUUID(),
          organizationId: context.organization.id,
          enabled: true,
          cronTime: "23:00",
          retentionCount: 14
        }
      });
    }

    return {
      enabled: config.enabled,
      cronTime: config.cronTime,
      retentionCount: config.retentionCount,
      lastRunAt: config.lastRunAt?.toISOString() ?? null,
      nextRunAt: config.nextRunAt?.toISOString() ?? null,
      updatedAt: config.updatedAt.toISOString()
    };
  }

  async updateBackupSchedule(input: {
    enabled: boolean;
    cronTime: string;
    retentionCount: number;
  }) {
    const context = await this.ensureDefaultContext();
    if (!/^\d{2}:\d{2}$/.test(input.cronTime)) {
      throw new BadRequestException("Giờ sao lưu tự động phải theo định dạng HH:mm (vd: 23:00).");
    }
    const retentionCount = Math.min(90, Math.max(1, Number(input.retentionCount || 14)));

    const existing = await this.getBackupSchedule();
    const updated = await this.prisma.backupScheduleConfig.update({
      where: { organizationId: context.organization.id },
      data: {
        enabled: Boolean(input.enabled),
        cronTime: input.cronTime,
        retentionCount
      }
    });

    await this.prisma.auditEvent.create({
      data: {
        id: randomUUID(),
        organizationId: context.organization.id,
        actorUserId: context.user?.id ?? null,
        action: "BACKUP_SCHEDULE_UPDATED",
        entityName: "BackupScheduleConfig",
        entityId: updated.id,
        before_data: JSON.stringify(existing),
        after_data: JSON.stringify({
          enabled: updated.enabled,
          cronTime: updated.cronTime,
          retentionCount: updated.retentionCount
        }),
        ipAddress: "127.0.0.1",
        user_agent: "web-admin",
        request_id: randomUUID(),
        createdAt: new Date()
      }
    });

    return {
      enabled: updated.enabled,
      cronTime: updated.cronTime,
      retentionCount: updated.retentionCount,
      lastRunAt: updated.lastRunAt?.toISOString() ?? null,
      nextRunAt: updated.nextRunAt?.toISOString() ?? null,
      updatedAt: updated.updatedAt.toISOString()
    };
  }

  // =========================================================================
  // 4. GENERAL ORGANIZATION, PERSONNEL & COST TARGET SETTINGS
  // =========================================================================

  private getSettingsFilePath(): string {
    const cwd = process.cwd();
    const repoRoot = cwd.endsWith(path.join("apps", "api"))
      ? path.resolve(cwd, "..", "..")
      : cwd;
    const dir = path.resolve(repoRoot, "config");
    fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, "general-settings.json");
  }

  async getGeneralSettings(): Promise<GeneralSettings> {
    const filePath = this.getSettingsFilePath();
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_GENERAL_SETTINGS, ...parsed };
      }
    } catch (err) {
      this.logger.warn(`Failed reading general-settings.json: ${String(err)}`);
    }
    return { ...DEFAULT_GENERAL_SETTINGS };
  }

  async updateGeneralSettings(input: Partial<GeneralSettings>): Promise<GeneralSettings> {
    const context = await this.ensureDefaultContext();
    const prev = await this.getGeneralSettings();

    const next: GeneralSettings = {
      companyName: String(input.companyName ?? prev.companyName).trim() || DEFAULT_GENERAL_SETTINGS.companyName,
      shortBrandName: String(input.shortBrandName ?? prev.shortBrandName).trim() || DEFAULT_GENERAL_SETTINGS.shortBrandName,
      taxCode: String(input.taxCode ?? prev.taxCode).trim() || DEFAULT_GENERAL_SETTINGS.taxCode,
      address: String(input.address ?? prev.address).trim() || DEFAULT_GENERAL_SETTINGS.address,
      workshopAddress: String(input.workshopAddress ?? prev.workshopAddress).trim() || DEFAULT_GENERAL_SETTINGS.workshopAddress,
      phone: String(input.phone ?? prev.phone).trim(),
      bankAccountNo: String(input.bankAccountNo ?? prev.bankAccountNo ?? "").trim(),
      bankCode: String(input.bankCode ?? prev.bankCode ?? "").trim(),
      bankName: String(input.bankName ?? prev.bankName ?? "").trim(),
      bankBranch: String(input.bankBranch ?? prev.bankBranch ?? "").trim(),
      bankAccount: (() => {
        const accNo = String(input.bankAccountNo ?? prev.bankAccountNo ?? "").trim();
        const bName = String(input.bankName ?? prev.bankName ?? "").trim();
        const branch = String(input.bankBranch ?? prev.bankBranch ?? "").trim();
        if (accNo || bName) {
          return [accNo, [bName, branch].filter(Boolean).join(" ")].filter(Boolean).join(" — ");
        }
        return String(input.bankAccount ?? prev.bankAccount).trim();
      })(),
      defaultInvoiceSeries: String(input.defaultInvoiceSeries ?? prev.defaultInvoiceSeries).trim() || "C26TPH",
      directorName: String(input.directorName ?? prev.directorName).trim(),
      directorTitle: String(input.directorTitle ?? prev.directorTitle).trim() || "Giám đốc",
      chiefAccountantName: String(input.chiefAccountantName ?? prev.chiefAccountantName).trim(),
      preparerName: String(input.preparerName ?? prev.preparerName).trim(),
      purchasingOfficerName: String(input.purchasingOfficerName ?? prev.purchasingOfficerName).trim(),
      accountingCertNo: String(input.accountingCertNo ?? prev.accountingCertNo).trim(),
      accountingFirmName: String(input.accountingFirmName ?? prev.accountingFirmName).trim(),
      targetUnitCostPerKg: Math.max(1000, Number(input.targetUnitCostPerKg ?? prev.targetUnitCostPerKg) || 21500),
      oilDensityKgPerLiter: Math.min(1.2, Math.max(0.5, Number(input.oilDensityKgPerLiter ?? prev.oilDensityKgPerLiter) || 0.915)),
      targetYieldMinPct: Math.min(50, Math.max(5, Number(input.targetYieldMinPct ?? prev.targetYieldMinPct) || 20)),
      targetYieldMaxPct: Math.min(60, Math.max(10, Number(input.targetYieldMaxPct ?? prev.targetYieldMaxPct) || 23)),
      citRatePct: Math.min(50, Math.max(0, Number(input.citRatePct ?? prev.citRatePct) || 20)),
      nonCashThresholdVnd: Math.max(0, Number(input.nonCashThresholdVnd ?? prev.nonCashThresholdVnd) || 5000000),
      updatedAt: new Date().toISOString()
    };

    const filePath = this.getSettingsFilePath();
    fs.writeFileSync(filePath, JSON.stringify(next, null, 2), "utf-8");

    try {
      await this.prisma.auditEvent.create({
        data: {
          id: randomUUID(),
          organizationId: context.organization.id,
          actorUserId: context.user.id,
          action: "SYSTEM_SETTINGS_UPDATED",
          entityName: "GeneralSettings",
          entityId: context.organization.id,
          before_data: JSON.stringify(prev),
          after_data: JSON.stringify(next),
          ipAddress: "127.0.0.1",
          user_agent: "web-admin",
          request_id: randomUUID(),
          createdAt: new Date()
        }
      });
    } catch (err) {
      this.logger.warn(`Could not write audit event for settings update: ${String(err)}`);
    }

    return next;
  }

  // =========================================================================
  // 5. AUTOMATION #3 (DAILY ALERTS) & #4 (MONTHLY CLOSE + 01/TNDN)
  // =========================================================================

  async getAutomationAlerts() {
    const context = await this.ensureDefaultContext();
    const settings = await this.getGeneralSettings();

    const [batches, invoices, payments] = await Promise.all([
      this.prisma.productionBatch.findMany({
        where: { organizationId: context.organization.id },
        orderBy: { batchDate: "desc" }
      }),
      this.prisma.voucher.findMany({
        where: {
          organizationId: context.organization.id,
          voucherType: { in: ["PNK", "HDM", "HDB"] }
        },
        include: { lines: true },
        orderBy: { voucherDate: "desc" }
      }),
      this.prisma.voucher.findMany({
        where: {
          organizationId: context.organization.id,
          voucherType: { in: ["PT", "PC", "BC", "BN"] },
          reference_invoice_no: { not: null }
        },
        select: {
          reference_invoice_no: true,
          voucherType: true,
          total_debit: true,
          total_credit: true
        }
      })
    ]);

    const paidByInvoice = new Map<string, number>();
    const hasBnByInvoice = new Set<string>();
    for (const p of payments) {
      if (!p.reference_invoice_no) continue;
      const amt = Number(p.total_debit || p.total_credit || 0);
      paidByInvoice.set(p.reference_invoice_no, (paidByInvoice.get(p.reference_invoice_no) || 0) + amt);
      if (p.voucherType === "BN") {
        hasBnByInvoice.add(p.reference_invoice_no);
      }
    }

    // 1. Cảnh báo sản xuất: Mẻ ép tụt tỷ lệ thu hồi dầu < targetYieldMinPct
    const lowYieldBatches = batches
      .filter((b) => Number(b.oilYieldRate) > 0 && Number(b.oilYieldRate) < settings.targetYieldMinPct)
      .slice(0, 10)
      .map((b) => ({
        id: b.id,
        batchCode: b.batchCode,
        batchDate: b.batchDate.toISOString().slice(0, 10),
        supplierName: b.supplierName || "Thương lái lẻ",
        rawMaterialKg: Number(b.rawMaterialKg),
        crudeOilKg: Number(b.crudeOilKg),
        oilYieldRate: Number(b.oilYieldRate),
        deficitPct: Number((settings.targetYieldMinPct - Number(b.oilYieldRate)).toFixed(2))
      }));

    // 2. Cảnh báo công nợ quá hạn & 3. Cảnh báo VAT >= ngưỡng thiếu UNC
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let overdueArCount = 0;
    let overdueArAmount = 0;
    let overdueApCount = 0;
    let overdueApAmount = 0;
    const overdueArByCustomer = new Map<string, { name: string; amount: number; count: number; maxDays: number }>();

    const pendingUncInvoices: Array<{
      id: string;
      voucherNo: string;
      voucherDate: string;
      supplierName: string;
      vatAmount: number;
      totalAmount: number;
    }> = [];
    let pendingUncVatAmount = 0;

    for (const v of invoices) {
      const isAr = v.voucherType === "HDB";
      const totalAmount = Number(isAr ? (v.total_debit || v.total_credit || 0) : (v.total_credit || v.total_debit || 0));
      const paid = Math.min(totalAmount, Math.max(Number(v.matched_amount || 0), paidByInvoice.get(v.voucherNo) || 0));
      const remaining = Math.max(0, totalAmount - paid);

      if (remaining > 0) {
        const termDays = v.payment_term_days ?? (isAr ? 15 : 7);
        const dueDate = v.due_date ? new Date(v.due_date) : new Date(v.voucherDate.getTime() + termDays * 86400000);
        dueDate.setHours(0, 0, 0, 0);
        const overdueDays = Math.round((today.getTime() - dueDate.getTime()) / 86400000);
        if (overdueDays > 0) {
          if (isAr) {
            overdueArCount += 1;
            overdueArAmount += remaining;
            const cName = v.supplier_name || "Khách mua dầu";
            const cur = overdueArByCustomer.get(cName) || { name: cName, amount: 0, count: 0, maxDays: 0 };
            cur.amount += remaining;
            cur.count += 1;
            cur.maxDays = Math.max(cur.maxDays, overdueDays);
            overdueArByCustomer.set(cName, cur);
          } else {
            overdueApCount += 1;
            overdueApAmount += remaining;
          }
        }
      }

      const isInputVat = v.voucherType === "HDM" || v.doc_type === "VAT_INVOICE";
      if (!isAr && isInputVat && totalAmount >= settings.nonCashThresholdVnd && !hasBnByInvoice.has(v.voucherNo)) {
        const firstDebit = v.lines.find((l) => Number(l.debit_amount) > 0) || v.lines[0];
        const vatLine = v.lines.find((l) => l !== firstDebit && Number(l.debit_amount) > 0 && Number(l.tax_rate || 0) > 0);
        const vatAmt = vatLine
          ? Number(vatLine.debit_amount)
          : Math.max(0, totalAmount - Number(firstDebit?.debit_amount || totalAmount));
        if (vatAmt > 0) {
          pendingUncVatAmount += vatAmt;
          pendingUncInvoices.push({
            id: v.id,
            voucherNo: v.voucherNo,
            voucherDate: v.voucherDate.toISOString().slice(0, 10),
            supplierName: v.supplier_name || "Nhà cung cấp",
            vatAmount: vatAmt,
            totalAmount
          });
        }
      }
    }

    const topOverdueCustomers = Array.from(overdueArByCustomer.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const fmtM = (n: number) => `${(n / 1_000_000).toFixed(1).replace(".", ",")} Tr`;
    const todayLabel = new Date().toLocaleDateString("vi-VN");
    const briefingLines = [
      `[${settings.shortBrandName}] BẢN TIN VẬN HÀNH & THUẾ NGÀY ${todayLabel}`,
      `1. Công nợ phải thu quá hạn (TK 131): ${overdueArCount} HĐ — ${fmtM(overdueArAmount)}` +
        (topOverdueCustomers[0] ? ` (Ưu tiên: ${topOverdueCustomers[0].name} - ${fmtM(topOverdueCustomers[0].amount)})` : ""),
      `2. Công nợ phải trả quá hạn (TK 331): ${overdueApCount} chứng từ — ${fmtM(overdueApAmount)}`,
      `3. Thuế GTGT cần bổ sung UNC (HĐ ≥ ${(settings.nonCashThresholdVnd / 1_000_000).toFixed(0)}Tr): ${pendingUncInvoices.length} HĐ — VAT treo ${fmtM(pendingUncVatAmount)}`,
      `4. Cảnh báo sản xuất (Tỷ lệ thu hồi < ${settings.targetYieldMinPct}%): ${lowYieldBatches.length} mẻ ép cần kiểm tra`
    ];

    return {
      generatedAt: new Date().toISOString(),
      thresholds: {
        targetYieldMinPct: settings.targetYieldMinPct,
        nonCashThresholdVnd: settings.nonCashThresholdVnd
      },
      production: {
        lowYieldCount: lowYieldBatches.length,
        lowYieldBatches
      },
      debts: {
        overdueArCount,
        overdueArAmount,
        overdueApCount,
        overdueApAmount,
        topOverdueCustomers
      },
      tax: {
        pendingUncCount: pendingUncInvoices.length,
        pendingUncVatAmount,
        pendingUncInvoices
      },
      briefingText: briefingLines.join("\n")
    };
  }

  async getMonthlyClosePackage(monthParam?: string) {
    const context = await this.ensureDefaultContext();
    const settings = await this.getGeneralSettings();

    const allDates = await this.prisma.voucher.findMany({
      where: {
        organizationId: context.organization.id,
        voucherType: { in: ["PNK", "HDM", "HDB"] }
      },
      select: { voucherDate: true },
      orderBy: { voucherDate: "desc" }
    });

    const monthSet = new Set<string>();
    for (const row of allDates) {
      monthSet.add(row.voucherDate.toISOString().slice(0, 7));
    }
    const availableMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));
    const selectedMonth =
      monthParam && /^\d{4}-\d{2}$/.test(monthParam)
        ? monthParam
        : availableMonths[0] || new Date().toISOString().slice(0, 7);

    const [yyyy, mm] = selectedMonth.split("-").map(Number);
    const startDate = new Date(Date.UTC(yyyy, mm - 1, 1));
    const endDate = new Date(Date.UTC(yyyy, mm, 1));

    const [vouchers, batches, bnPayments] = await Promise.all([
      this.prisma.voucher.findMany({
        where: {
          organizationId: context.organization.id,
          voucherType: { in: ["PNK", "HDM", "HDB"] },
          voucherDate: { gte: startDate, lt: endDate }
        },
        include: { lines: true },
        orderBy: { voucherDate: "asc" }
      }),
      this.prisma.productionBatch.findMany({
        where: {
          organizationId: context.organization.id,
          batchDate: { gte: startDate, lt: endDate }
        }
      }),
      this.prisma.voucher.findMany({
        where: {
          organizationId: context.organization.id,
          voucherType: "BN",
          reference_invoice_no: { not: null }
        },
        select: { reference_invoice_no: true }
      })
    ]);

    const hasBn = new Set(bnPayments.map((b) => b.reference_invoice_no).filter(Boolean) as string[]);

    const tndn01Rows: Array<{
      id: string;
      voucherNo: string;
      voucherDate: string;
      sellerName: string;
      sellerAddress: string;
      sellerIdNo: string;
      itemName: string;
      quantityKg: number;
      unitPrice: number;
      totalAmount: number;
      vehiclePlate: string;
    }> = [];

    let totalTndnKg = 0;
    let totalTndnAmount = 0;
    let totalRevenue = 0;
    let totalInputCost = 0;
    let outputVat = 0;
    let inputVatEligible = 0;
    let inputVatPendingUnc = 0;
    let pendingUncCount = 0;

    for (const v of vouchers) {
      if (v.voucherType === "PNK") {
        const firstLine = v.lines.find((l) => Number(l.debit_amount) > 0) || v.lines[0];
        const qty = Number(firstLine?.quantity || 0);
        const unitPrice = Number(firstLine?.unit_price || 0);
        const total = Number(v.total_credit || v.total_debit || 0);
        const plate = v.description?.match(/xe\s+([0-9A-Z.-]+)/i)?.[1] || "";

        totalTndnKg += qty;
        totalTndnAmount += total;
        totalInputCost += total;

        tndn01Rows.push({
          id: v.id,
          voucherNo: v.voucherNo,
          voucherDate: v.voucherDate.toISOString().slice(0, 10),
          sellerName: v.supplier_name || "Thương lái cơm dừa",
          sellerAddress: v.counterparty_address || "Chợ Lách, Bến Tre",
          sellerIdNo: v.counterparty_id_no || "",
          itemName: "Cơm dừa nguyên liệu ép dầu",
          quantityKg: qty,
          unitPrice,
          totalAmount: total,
          vehiclePlate: plate
        });
      } else if (v.voucherType === "HDM") {
        const total = Number(v.total_credit || v.total_debit || 0);
        const firstLine = v.lines.find((l) => Number(l.debit_amount) > 0) || v.lines[0];
        const vatLine = v.lines.find((l) => l !== firstLine && Number(l.debit_amount) > 0 && Number(l.tax_rate || 0) > 0);
        const vatAmt = vatLine
          ? Number(vatLine.debit_amount)
          : Math.max(0, total - Number(firstLine?.debit_amount || total));
        const sub = Math.max(0, total - vatAmt);
        totalInputCost += sub;

        const requiresUnc = total >= settings.nonCashThresholdVnd;
        if (!requiresUnc || hasBn.has(v.voucherNo)) {
          inputVatEligible += vatAmt;
        } else {
          inputVatPendingUnc += vatAmt;
          pendingUncCount += 1;
        }
      } else if (v.voucherType === "HDB") {
        const firstLine = v.lines.find((l) => l.quantity && Number(l.quantity) > 0) || v.lines[0];
        const qty = Number(firstLine?.quantity || 0);
        const price = Number(firstLine?.unit_price || 0);
        const total = Number(v.total_debit || v.total_credit || 0);
        const sub = qty > 0 && price > 0 ? Math.round(qty * price) : total;
        const vatAmt = Math.max(0, total - sub);
        totalRevenue += sub;
        outputVat += vatAmt;
      }
    }

    const totalRawKg = batches.reduce((s, b) => s + Number(b.rawMaterialKg), 0);
    const totalOilKg = batches.reduce((s, b) => s + Number(b.crudeOilKg), 0);
    const avgYieldPct = totalRawKg > 0 ? Number(((totalOilKg / totalRawKg) * 100).toFixed(2)) : 0;

    return {
      month: selectedMonth,
      availableMonths,
      settings,
      tndn01Summary: {
        rowCount: tndn01Rows.length,
        totalKg: totalTndnKg,
        totalAmount: totalTndnAmount,
        rows: tndn01Rows
      },
      financialSummary: {
        totalRevenue,
        totalInputCost,
        grossMargin: totalRevenue - totalInputCost,
        outputVat,
        inputVatEligible,
        inputVatPendingUnc,
        netVatPayable: outputVat - inputVatEligible,
        pendingUncCount,
        batchCount: batches.length,
        totalOilKg,
        avgYieldPct
      }
    };
  }

  private async checkAndRunScheduledBackup() {
    if (this.isAutoBackupRunning) return;
    try {
      const configs = await this.prisma.backupScheduleConfig.findMany({
        where: { enabled: true }
      });
      if (configs.length === 0) return;

      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const todayStr = now.toISOString().slice(0, 10);

      for (const cfg of configs) {
        if (cfg.cronTime !== hhmm) continue;
        if (cfg.lastRunAt && cfg.lastRunAt.toISOString().slice(0, 10) === todayStr) continue;

        this.isAutoBackupRunning = true;
        await this.createBackup({
          triggerType: "SCHEDULED",
          notes: `Sao lưu tự động hằng ngày lúc ${cfg.cronTime}`
        });
        await this.prisma.backupScheduleConfig.update({
          where: { id: cfg.id },
          data: { lastRunAt: now }
        });
        this.logger.log(`Auto-backup completed for org ${cfg.organizationId}`);
      }
    } catch (err) {
      this.logger.error(`Scheduled backup error: ${String(err)}`);
    } finally {
      this.isAutoBackupRunning = false;
    }
  }

  async resetForGoLive() {
    const org = await this.prisma.organization.findFirst({ select: { id: true } });
    const orgId = org?.id ?? "";
    await this.prisma.$executeRawUnsafe("PRAGMA foreign_keys = OFF;");
    try {
      await this.prisma.bankReconciliationMatch.deleteMany({});
      await this.prisma.bankStatementLine.deleteMany({});
      await this.prisma.bankStatement.deleteMany({});
      await this.prisma.voucherLine.deleteMany({});
      await this.prisma.voucher.deleteMany({});
      await this.prisma.productionBatch.deleteMany({});
      await this.prisma.fixed_assets.deleteMany({});
      await this.prisma.customer.deleteMany({});
      await this.prisma.supplier.deleteMany({});
    } finally {
      await this.prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
    }

    if (orgId) {
      await this.prisma.auditEvent
        .create({
          data: {
            id: randomUUID(),
            organizationId: orgId,
            actorUserId: null,
            action: "GOLIVE_RESET",
            entityName: "system",
            entityId: orgId,
            before_data: null,
            after_data: JSON.stringify({ note: "Cleared operational & demo data for production go-live" }),
            ipAddress: "127.0.0.1",
            user_agent: "PhuHaiOil-System",
            request_id: null,
            createdAt: new Date()
          }
        })
        .catch(() => undefined);
    }

    return {
      ok: true,
      message: "Đã xóa sạch toàn bộ dữ liệu mẫu! Hệ thống sẵn sàng nhập dữ liệu vận hành thật."
    };
  }

  async loadDemoData() {
    const backupDir = path.resolve(process.cwd(), "backups");
    const candidates = fs.existsSync(backupDir)
      ? fs
          .readdirSync(backupDir)
          .filter((f) => f.endsWith(".json"))
          .sort()
          .reverse()
      : [];

    if (candidates.length === 0) {
      throw new BadRequestException("Không tìm thấy file dữ liệu mẫu (.json) trong thư mục backups/.");
    }

    const chosenPath = path.join(backupDir, candidates[0]);
    const raw = JSON.parse(fs.readFileSync(chosenPath, "utf8"));
    const dataObj: Record<string, any[]> = raw.data || raw.tables || raw;

    const delegateMap: Record<string, string> = {
      accounts: "account",
      customers: "customer",
      suppliers: "supplier",
      cashBooks: "cashBook",
      bank_accounts: "bank_accounts",
      fixed_assets: "fixed_assets",
      productionBatches: "productionBatch",
      vouchers: "voucher",
      voucherLines: "voucherLine"
    };

    let restoredRows = 0;
    await this.prisma.$executeRawUnsafe("PRAGMA foreign_keys = OFF;");
    try {
      await this.prisma.bankReconciliationMatch.deleteMany({});
      await this.prisma.bankStatementLine.deleteMany({});
      await this.prisma.bankStatement.deleteMany({});
      await this.prisma.voucherLine.deleteMany({});
      await this.prisma.voucher.deleteMany({});
      await this.prisma.productionBatch.deleteMany({});
      await this.prisma.fixed_assets.deleteMany({});
      await this.prisma.customer.deleteMany({});
      await this.prisma.supplier.deleteMany({});

      for (const [key, delegateName] of Object.entries(delegateMap)) {
        const rows = dataObj[key];
        if (!Array.isArray(rows) || rows.length === 0) continue;
        const delegate = (this.prisma as any)[delegateName];
        if (!delegate || typeof delegate.create !== "function") continue;
        for (const row of rows) {
          const cleaned: Record<string, any> = {};
          for (const [col, val] of Object.entries(row)) {
            if (val !== null && typeof val === "object" && !(val instanceof Date)) {
              cleaned[col] = JSON.stringify(val);
            } else {
              cleaned[col] = val;
            }
          }
          try {
            await delegate.create({ data: cleaned });
            restoredRows++;
          } catch {
            // skip duplicate master rows (e.g. accounts, cashBooks, bank_accounts)
          }
        }
      }
    } finally {
      await this.prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
    }

    return {
      ok: true,
      fileName: candidates[0],
      restoredRows,
      message: `Đã nạp lại ${restoredRows} dòng dữ liệu mẫu từ ${candidates[0]}!`
    };
  }
}
