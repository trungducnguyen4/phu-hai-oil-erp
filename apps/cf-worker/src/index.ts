import { DEMO_SEED_STATEMENTS } from "./seed-sql";

interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  JWT_SECRET?: string;
}

const DEFAULT_SECRET = "phuhai-oil-cf-worker-jwt-secret-2026";

const LOCKED_COMPANY_INFO = {
  companyName: "CÔNG TY TNHH ĐẦU TƯ SẢN XUẤT THƯƠNG MẠI PHÚ HẢI",
  shortBrandName: "PHU HAI TMI CO., LTD",
  taxCode: "0318244505",
  address: "140 Nguyễn Văn Khối, Phường Thông Tây Hội, TP Hồ Chí Minh, Việt Nam",
  workshopAddress: "Thửa đất số 381, tờ bản đồ số 24, Ấp Hưng Hòa Tây, Xã Hưng Nhượng, Tỉnh Vĩnh Long, Việt Nam (CN Vĩnh Long — MST: 0318244505-001)",
  phone: "092 8928 636",
  directorName: "Nguyễn Lâm Thanh Phú",
  directorTitle: "Giám đốc / Người đại diện theo pháp luật"
};

const DEFAULT_SETTINGS = {
  ...LOCKED_COMPANY_INFO,
  bankAccount: "102874920184 — Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank) CN Bến Tre",
  bankAccountNo: "102874920184",
  bankCode: "VCB",
  bankName: "Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)",
  bankBranch: "CN Bến Tre",
  defaultInvoiceSeries: "C26TPH",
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

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": "no-store"
    }
  });
}

function b64url(bytes: Uint8Array): string {
  let str = "";
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function b64urlDecode(str: string): string {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function signJwt(payload: Record<string, unknown>, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const header = b64url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const now = Math.floor(Date.now() / 1000);
  const body = b64url(enc.encode(JSON.stringify({ ...payload, iat: now, exp: now + 12 * 3600 })));
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${header}.${body}`));
  return `${header}.${body}.${b64url(new Uint8Array(sig))}`;
}

async function verifyJwt(token: string, secret: string): Promise<Record<string, any> | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expected = b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${header}.${body}`))));
    if (expected !== sig) return null;
    const decoded = JSON.parse(b64urlDecode(body));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function mapVoucher(r: any) {
  return {
    id: r.id,
    voucherNo: r.voucher_no,
    voucherType: r.voucher_type,
    voucherDate: r.voucher_date,
    docType: r.doc_type || (r.voucher_type === "HDM" || r.voucher_type === "HDB" ? "VAT_INVOICE" : "PURCHASE_SLIP"),
    costCategory: r.cost_category || "RAW_MATERIAL",
    processStage: r.process_stage || "EP",
    allocationMode: r.allocation_mode || "BATCH",
    paymentChannel: r.payment_channel || "cash",
    paymentStatus: r.payment_status || "UNPAID",
    paymentTermDays: Number(r.payment_term_days || 15),
    dueDate: r.due_date || r.voucher_date,
    supplierName: r.supplier_name || r.counterparty_name || "",
    customerName: r.counterparty_name || r.supplier_name || "",
    counterpartyName: r.counterparty_name || r.supplier_name || "",
    counterpartyTaxCode: r.counterparty_tax_code || "",
    taxCode: r.counterparty_tax_code || "",
    counterpartyIdNo: r.counterparty_id_no || "",
    counterpartyAddress: r.counterparty_address || "",
    vehiclePlate: r.vehicle_plate || "",
    netWeightKg: Number(r.net_weight_kg || 0),
    unitPrice: Number(r.unit_price || 0),
    handlingFee: Number(r.handling_fee || 0),
    productType: r.product_type || "CRUDE_OIL",
    quantity: Number(r.quantity || 0),
    subtotal: Number(r.subtotal || 0),
    vatRate: Number(r.vat_rate || 0),
    vatAmount: Number(r.vat_amount || 0),
    totalAmount: Number(r.total_amount || 0),
    amount: Number(r.total_amount || 0),
    paidAmount: Number(r.paid_amount || 0),
    debitAccount: r.voucher_type === "PT" ? "1111" : r.voucher_type === "BC" ? "1121" : "331",
    creditAccount: r.voucher_type === "PC" ? "1111" : r.voucher_type === "BN" ? "1121" : "131",
    content: r.description || "",
    invoiceTemplate: r.invoice_template || "1",
    invoiceSeries: r.invoice_series || "C26TPH",
    taxAuthorityCode: r.tax_authority_code || "",
    paymentMethodLabel: r.payment_method_label || "TM/CK",
    description: r.description || "",
    createdAt: r.created_at || r.voucher_date
  };
}

function mapBatch(r: any) {
  const rawMaterialKg = Number(r.raw_material_kg || 0);
  const crudeOilKg = Number(r.crude_oil_kg || 0);
  const byproductKg = Number(r.byproduct_kg || 0);
  return {
    id: r.id,
    batchCode: r.batch_code,
    batchDate: r.batch_date,
    supplierName: r.supplier_name || "",
    rawMaterialKg,
    crudeOilKg,
    crudeOilLiters: Number((crudeOilKg / 0.915).toFixed(1)),
    byproductKg,
    oilYieldRate: Number(r.oil_yield_rate || 0),
    unitCostPerKg: Number(r.unit_cost_per_kg || 0),
    status: r.status || "COMPLETED",
    notes: r.notes || "",
    createdAt: r.created_at || r.batch_date
  };
}

async function logActivity(
  env: Env,
  user: Record<string, any> | null,
  entry: {
    action: string;
    entityType: string;
    entityId?: string;
    entityLabel?: string;
    summary: string;
    changes?: Record<string, { before: unknown; after: unknown }> | null;
  }
) {
  try {
    await env.DB.prepare(
      `INSERT INTO activity_logs (id, actor_id, actor_name, actor_role, action, entity_type, entity_id, entity_label, summary, changes_json, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    )
      .bind(
        crypto.randomUUID(),
        user?.id || null,
        user?.fullName || user?.username || "Hệ thống",
        user?.role || "system",
        entry.action,
        entry.entityType,
        entry.entityId || "",
        entry.entityLabel || "",
        entry.summary,
        entry.changes ? JSON.stringify(entry.changes) : null,
        new Date().toISOString()
      )
      .run();
  } catch {
    // Never block business transactions if audit log write fails
  }
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  const method = request.method.toUpperCase();
  const secret = env.JWT_SECRET || DEFAULT_SECRET;

  // 1. Public Auth Login
  if (path === "/auth/login" && method === "POST") {
    const body = (await request.json().catch(() => ({}))) as { username?: string; email?: string; password?: string };
    const ident = (body.username || body.email || "").trim().toLowerCase();
    const shortU = ident.includes("@") ? ident.split("@")[0] : ident;
    const pwd = body.password || "";
    const user = await env.DB.prepare(
      "SELECT * FROM users WHERE lower(username) = ? OR lower(email) = ? LIMIT 1"
    ).bind(shortU, ident).first<any>();

    if (!user || user.password_plain !== pwd) {
      return json({ message: "Tên đăng nhập hoặc mật khẩu không chính xác." }, 401);
    }

    const payload = {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.full_name,
      role: user.role || "admin",
      organizationId: user.organization_id
    };
    const accessToken = await signJwt(payload, secret);
    return json({ accessToken, user: payload });
  }

  // Require Bearer JWT for all other /api/* routes
  const authHeader = request.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return json({ message: "Missing Bearer token" }, 401);
  }
  const currentUser = await verifyJwt(authHeader.slice(7).trim(), secret);
  if (!currentUser) {
    return json({ message: "Invalid or expired token" }, 401);
  }

  if (path === "/auth/me" && method === "GET") {
    return json({ authenticated: true, user: currentUser });
  }

  if (path === "/auth/users" && method === "GET") {
    if (currentUser.role !== "admin") {
      return json({ message: "Chỉ Quản trị viên (Admin) mới có quyền xem bảng phân quyền." }, 403);
    }
    const { results } = await env.DB.prepare(
      "SELECT id, username, email, full_name, role FROM users ORDER BY CASE role WHEN 'admin' THEN 1 WHEN 'director' THEN 2 WHEN 'accountant' THEN 3 ELSE 4 END"
    ).all();
    return json({
      users: results.map((u: any) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.full_name,
        role: u.role,
        status: "ACTIVE"
      }))
    });
  }

  if (path === "/auth/change-password" && method === "POST") {
    const body = (await request.json().catch(() => ({}))) as { newPassword?: string };
    const newPwd = (body.newPassword || "").trim();
    if (newPwd.length < 8) return json({ message: "Mật khẩu mới cần dài tối thiểu 8 ký tự." }, 400);
    await env.DB.prepare("UPDATE users SET password_plain = ? WHERE id = ?").bind(newPwd, currentUser.id).run();
    return json({ ok: true });
  }

  // 2. Purchasing
  if (path === "/purchasing/invoices" && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT * FROM vouchers WHERE voucher_type IN ('PCN','HDM') ORDER BY voucher_date DESC, created_at DESC"
    ).all();
    return json(results.map(mapVoucher));
  }

  if (path === "/purchasing/check-duplicate" && method === "GET") {
    const no = (url.searchParams.get("voucherNo") || "").trim();
    if (!no) return json({ exists: false });
    const row = await env.DB.prepare("SELECT id FROM vouchers WHERE voucher_no = ? LIMIT 1").bind(no).first();
    return json({ exists: Boolean(row) });
  }

  if (path === "/purchasing/invoices" && method === "POST") {
    const b = (await request.json().catch(() => ({}))) as any;
    const id = crypto.randomUUID();
    const vType = b.docType === "VAT_INVOICE" ? "HDM" : "PCN";
    const total = Number(b.totalAmount || 0);
    const vatRate = Number(b.vatRate || 0);
    const subtotal = Number(b.subtotal || (vatRate > 0 ? Math.round(total / (1 + vatRate / 100)) : total));
    const vatAmount = Number(b.vatAmount || Math.max(0, total - subtotal));
    await env.DB.prepare(
      `INSERT INTO vouchers (id, voucher_no, voucher_type, voucher_date, doc_type, cost_category, process_stage, allocation_mode, payment_channel, payment_status, supplier_name, counterparty_name, counterparty_tax_code, counterparty_id_no, counterparty_address, vehicle_plate, net_weight_kg, unit_price, handling_fee, subtotal, vat_rate, vat_amount, total_amount, paid_amount, payment_method_label, description, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
      .bind(
        id,
        b.voucherNo || `PCN-${Date.now()}`,
        vType,
        b.voucherDate || new Date().toISOString().slice(0, 10),
        b.docType || "PURCHASE_SLIP",
        b.costCategory || "RAW_MATERIAL",
        b.processStage || "EP",
        b.costCategory === "RAW_MATERIAL" ? "BATCH" : "PERIOD",
        b.paymentMethodLabel === "CK" ? "bank" : "cash",
        "UNPAID",
        b.supplierName || "",
        b.supplierName || "",
        b.counterpartyTaxCode || "",
        b.counterpartyIdNo || "",
        b.counterpartyAddress || "",
        b.vehiclePlate || "",
        Number(b.netWeightKg || 0),
        Number(b.unitPrice || 0),
        Number(b.handlingFee || 0),
        subtotal,
        vatRate,
        vatAmount,
        total,
        0,
        b.paymentMethodLabel || "TM",
        b.description || "",
        new Date().toISOString()
      )
      .run();
    const created = await env.DB.prepare("SELECT * FROM vouchers WHERE id = ?").bind(id).first<any>();
    await logActivity(env, currentUser, {
      action: "CREATE",
      entityType: "voucher",
      entityId: id,
      entityLabel: created?.voucher_no || b.voucherNo || id,
      summary: `đã tạo phiếu thu mua ${created?.voucher_no || ""} (${b.supplierName || "NCC"})`
    });
    return json(mapVoucher(created), 201);
  }

  const delPurchaseMatch = path.match(/^\/purchasing\/invoices\/([^/]+)$/);
  if (delPurchaseMatch && method === "DELETE") {
    const oldV = await env.DB.prepare("SELECT voucher_no FROM vouchers WHERE id = ?").bind(delPurchaseMatch[1]).first<any>();
    await env.DB.prepare("DELETE FROM vouchers WHERE id = ?").bind(delPurchaseMatch[1]).run();
    await logActivity(env, currentUser, {
      action: "DELETE",
      entityType: "voucher",
      entityId: delPurchaseMatch[1],
      entityLabel: oldV?.voucher_no || delPurchaseMatch[1],
      summary: `đã xóa phiếu thu mua ${oldV?.voucher_no || delPurchaseMatch[1]}`
    });
    return json({ ok: true });
  }

  const payPurchaseMatch = path.match(/^\/purchasing\/invoices\/([^/]+)\/create-payment$/);
  if (payPurchaseMatch && method === "POST") {
    const oldV = await env.DB.prepare("SELECT voucher_no FROM vouchers WHERE id = ?").bind(payPurchaseMatch[1]).first<any>();
    await env.DB.prepare("UPDATE vouchers SET payment_status = 'PAID', paid_amount = total_amount WHERE id = ?")
      .bind(payPurchaseMatch[1])
      .run();
    await logActivity(env, currentUser, {
      action: "PAY",
      entityType: "voucher",
      entityId: payPurchaseMatch[1],
      entityLabel: oldV?.voucher_no || payPurchaseMatch[1],
      summary: `đã thanh toán phiếu thu mua ${oldV?.voucher_no || payPurchaseMatch[1]}`
    });
    return json({ ok: true });
  }

  // 3. Production Batches & Supplier Yields
  if (path === "/production/batches" && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT * FROM production_batches ORDER BY batch_date DESC, created_at DESC"
    ).all();
    return json(results.map(mapBatch));
  }

  if (path === "/production/batches" && method === "POST") {
    const b = (await request.json().catch(() => ({}))) as any;
    const id = crypto.randomUUID();
    const rawKg = Number(b.rawMaterialKg || 0);
    const oilKg = Number(b.crudeOilKg || 0);
    const bypKg = Number(b.byproductKg || 0);
    const yieldRate = rawKg > 0 ? Number(((oilKg / rawKg) * 100).toFixed(2)) : 0;
    await env.DB.prepare(
      `INSERT INTO production_batches (id, batch_code, batch_date, supplier_name, raw_material_kg, crude_oil_kg, byproduct_kg, oil_yield_rate, unit_cost_per_kg, status, notes, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
    )
      .bind(
        id,
        b.batchCode || `ME-${Date.now()}`,
        b.batchDate || new Date().toISOString().slice(0, 10),
        b.supplierName || "",
        rawKg,
        oilKg,
        bypKg,
        yieldRate,
        Number(b.unitCostPerKg || 18200),
        "COMPLETED",
        b.notes || "",
        new Date().toISOString()
      )
      .run();
    const created = await env.DB.prepare("SELECT * FROM production_batches WHERE id = ?").bind(id).first<any>();
    await logActivity(env, currentUser, {
      action: "CREATE",
      entityType: "batch",
      entityId: id,
      entityLabel: created?.batch_code || b.batchCode || id,
      summary: `đã ghi nhận mẻ ép ${created?.batch_code || ""}`
    });
    return json(mapBatch(created), 201);
  }

  if (path === "/production/supplier-yields" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM production_batches").all();
    const bySup = new Map<string, { supplierName: string; batchCount: number; totalRawKg: number; totalCrudeOilKg: number }>();
    for (const r of results as any[]) {
      const name = r.supplier_name || "Thương lái khác";
      const cur = bySup.get(name) || { supplierName: name, batchCount: 0, totalRawKg: 0, totalCrudeOilKg: 0 };
      cur.batchCount += 1;
      cur.totalRawKg += Number(r.raw_material_kg || 0);
      cur.totalCrudeOilKg += Number(r.crude_oil_kg || 0);
      bySup.set(name, cur);
    }
    const list = Array.from(bySup.values())
      .map((s) => {
        const avgYieldRate = s.totalRawKg > 0 ? Number(((s.totalCrudeOilKg / s.totalRawKg) * 100).toFixed(2)) : 0;
        const rating = avgYieldRate >= 22 ? "EXCELLENT" : avgYieldRate >= 20 ? "GOOD" : avgYieldRate >= 18.5 ? "AVERAGE" : "POOR";
        return { ...s, avgYieldRate, rating, recommendation: "" };
      })
      .sort((a, b) => b.avgYieldRate - a.avgYieldRate);
    return json(list);
  }

  // 4. Sales
  if (path === "/sales/invoices" && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT * FROM vouchers WHERE voucher_type = 'HDB' ORDER BY voucher_date DESC, created_at DESC"
    ).all();
    return json(results.map(mapVoucher));
  }

  if (path === "/sales/invoices" && method === "POST") {
    const b = (await request.json().catch(() => ({}))) as any;
    const id = crypto.randomUUID();
    const total = Number(b.totalAmount || 0);
    const vatRate = Number(b.vatRate || 0);
    const subtotal = Number(b.subtotal || (vatRate > 0 ? Math.round(total / (1 + vatRate / 100)) : total));
    const vatAmount = Number(b.vatAmount || Math.max(0, total - subtotal));
    await env.DB.prepare(
      `INSERT INTO vouchers (id, voucher_no, voucher_type, voucher_date, doc_type, payment_status, payment_term_days, due_date, supplier_name, counterparty_name, counterparty_tax_code, counterparty_id_no, counterparty_address, product_type, quantity, unit_price, subtotal, vat_rate, vat_amount, total_amount, paid_amount, invoice_template, invoice_series, payment_method_label, description, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
      .bind(
        id,
        b.voucherNo || `HDB-${Date.now()}`,
        "HDB",
        b.voucherDate || new Date().toISOString().slice(0, 10),
        b.docType || "VAT_INVOICE",
        "UNPAID",
        Number(b.creditDays || 15),
        b.dueDate || b.voucherDate || new Date().toISOString().slice(0, 10),
        b.customerName || "",
        b.customerName || "",
        b.taxCode || "",
        b.counterpartyIdNo || "",
        b.counterpartyAddress || "",
        b.productType || "CRUDE_OIL",
        Number(b.quantity || 0),
        Number(b.unitPrice || 0),
        subtotal,
        vatRate,
        vatAmount,
        total,
        0,
        b.invoiceTemplate || "1",
        b.invoiceSeries || "C26TPH",
        b.paymentMethodLabel || "CK",
        b.description || "",
        new Date().toISOString()
      )
      .run();
    const created = await env.DB.prepare("SELECT * FROM vouchers WHERE id = ?").bind(id).first<any>();
    await logActivity(env, currentUser, {
      action: "CREATE",
      entityType: "voucher",
      entityId: id,
      entityLabel: created?.voucher_no || b.voucherNo || id,
      summary: `đã lập hóa đơn đầu ra ${created?.voucher_no || ""} (${b.customerName || "Khách hàng"})`
    });
    return json(mapVoucher(created), 201);
  }

  const paySalesMatch = path.match(/^\/sales\/invoices\/([^/]+)\/payment$/);
  if (paySalesMatch && method === "POST") {
    const oldV = await env.DB.prepare("SELECT voucher_no FROM vouchers WHERE id = ?").bind(paySalesMatch[1]).first<any>();
    await env.DB.prepare("UPDATE vouchers SET payment_status = 'PAID', paid_amount = total_amount WHERE id = ?")
      .bind(paySalesMatch[1])
      .run();
    await logActivity(env, currentUser, {
      action: "PAY",
      entityType: "voucher",
      entityId: paySalesMatch[1],
      entityLabel: oldV?.voucher_no || paySalesMatch[1],
      summary: `đã ghi nhận thu tiền hóa đơn ${oldV?.voucher_no || paySalesMatch[1]}`
    });
    return json({ ok: true });
  }

  // 5. Suppliers
  if (path === "/suppliers" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM suppliers ORDER BY name ASC").all();
    return json(
      results.map((s: any) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        phone: s.phone || "",
        address: s.address || "",
        vehiclePlate: s.vehicle_plate || "",
        taxCode: s.tax_code || "",
        traderType: s.trader_type || "TRADER",
        status: s.status || "ACTIVE"
      }))
    );
  }

  if (path === "/suppliers" && method === "POST") {
    const b = (await request.json().catch(() => ({}))) as any;
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO suppliers (id, code, name, phone, address, vehicle_plate, tax_code, trader_type, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)"
    )
      .bind(id, b.code || `NCC-${Date.now().toString().slice(-4)}`, b.name || "", b.phone || "", b.address || "", b.vehiclePlate || "", b.taxCode || "", b.traderType || "TRADER", "ACTIVE", new Date().toISOString())
      .run();
    await logActivity(env, currentUser, {
      action: "CREATE",
      entityType: "supplier",
      entityId: id,
      entityLabel: b.name || id,
      summary: `đã thêm đối tác "${b.name || ""}"`
    });
    return json({ id, ...b }, 201);
  }

  const supIdMatch = path.match(/^\/suppliers\/([^/]+)$/);
  if (supIdMatch && (method === "PUT" || method === "PATCH")) {
    const supId = supIdMatch[1];
    const b = (await request.json().catch(() => ({}))) as any;
    const before = await env.DB.prepare("SELECT * FROM suppliers WHERE id = ?").bind(supId).first<any>();
    await env.DB.prepare(
      "UPDATE suppliers SET name = COALESCE(?, name), phone = COALESCE(?, phone), address = COALESCE(?, address), vehicle_plate = COALESCE(?, vehicle_plate), tax_code = COALESCE(?, tax_code), trader_type = COALESCE(?, trader_type) WHERE id = ?"
    )
      .bind(
        b.name ?? null,
        b.phone ?? null,
        b.address ?? null,
        b.vehiclePlate ?? null,
        b.taxCode ?? null,
        b.traderType ?? null,
        supId
      )
      .run();
    const updated = await env.DB.prepare("SELECT * FROM suppliers WHERE id = ?").bind(supId).first<any>();
    const changes: Record<string, { before: unknown; after: unknown }> = {};
    if (before && updated) {
      for (const k of ["name", "phone", "address", "vehicle_plate", "tax_code", "trader_type"]) {
        if ((before[k] || "") !== (updated[k] || "")) changes[k] = { before: before[k] || "", after: updated[k] || "" };
      }
    }
    await logActivity(env, currentUser, {
      action: "UPDATE",
      entityType: "supplier",
      entityId: supId,
      entityLabel: updated?.name || b.name || supId,
      summary: `đã chỉnh sửa đối tác "${updated?.name || b.name || supId}"`,
      changes: Object.keys(changes).length ? changes : null
    });
    return json(updated || { id: supId, ...b });
  }

  if (supIdMatch && method === "DELETE") {
    const supId = supIdMatch[1];
    const oldS = await env.DB.prepare("SELECT name FROM suppliers WHERE id = ?").bind(supId).first<any>();
    await env.DB.prepare("DELETE FROM suppliers WHERE id = ?").bind(supId).run();
    await logActivity(env, currentUser, {
      action: "DELETE",
      entityType: "supplier",
      entityId: supId,
      entityLabel: oldS?.name || supId,
      summary: `đã xóa đối tác "${oldS?.name || supId}"`
    });
    return json({ ok: true, id: supId });
  }

  // 6. Debts Summary
  if (path === "/debts/summary" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM vouchers WHERE voucher_type IN ('HDB','PCN','HDM')").all();
    const byKey = new Map<string, any>();
    const today = new Date();
    let totalReceivable = 0, overdueReceivable = 0, unpaidArCount = 0;
    let totalPayable = 0, overduePayable = 0, unpaidApCount = 0;
    const buckets = [
      { key: "CURRENT", label: "Trong hạn thanh toán", arAmount: 0, arCount: 0, apAmount: 0, apCount: 0 },
      { key: "OVER_1_15", label: "Quá hạn 1 – 15 ngày", arAmount: 0, arCount: 0, apAmount: 0, apCount: 0 },
      { key: "OVER_16_30", label: "Quá hạn 16 – 30 ngày", arAmount: 0, arCount: 0, apAmount: 0, apCount: 0 },
      { key: "OVER_30", label: "Quá hạn trên 30 ngày", arAmount: 0, arCount: 0, apAmount: 0, apCount: 0 }
    ];

    for (const r of results as any[]) {
      const side = r.voucher_type === "HDB" ? "AR" : "AP";
      const total = Number(r.total_amount || 0);
      const paid = r.payment_status === "PAID" ? total : Number(r.paid_amount || 0);
      const rem = Math.max(0, total - paid);
      const due = new Date(r.due_date || r.voucher_date);
      const overDays = rem > 0 ? Math.max(0, Math.floor((today.getTime() - due.getTime()) / 86400000)) : 0;
      const name = r.counterparty_name || r.supplier_name || (side === "AR" ? "Khách hàng" : "Thương lái");
      const key = `${side}:${name}`;
      const cp = byKey.get(key) || {
        key, side, name, taxCode: r.counterparty_tax_code || "",
        invoiceCount: 0, unpaidInvoiceCount: 0, totalInvoiced: 0, totalPaid: 0,
        remainingAmount: 0, overdueAmount: 0, maxOverdueDays: 0, invoices: []
      };
      cp.invoiceCount++;
      cp.totalInvoiced += total;
      cp.totalPaid += paid;
      cp.remainingAmount += rem;
      if (rem > 0) {
        cp.unpaidInvoiceCount++;
        if (overDays > 0) {
          cp.overdueAmount += rem;
          cp.maxOverdueDays = Math.max(cp.maxOverdueDays, overDays);
        }
        const bi = overDays <= 0 ? 0 : overDays <= 15 ? 1 : overDays <= 30 ? 2 : 3;
        if (side === "AR") {
          totalReceivable += rem; unpaidArCount++;
          if (overDays > 0) overdueReceivable += rem;
          buckets[bi].arAmount += rem; buckets[bi].arCount++;
        } else {
          totalPayable += rem; unpaidApCount++;
          if (overDays > 0) overduePayable += rem;
          buckets[bi].apAmount += rem; buckets[bi].apCount++;
        }
      }
      cp.invoices.push({
        id: r.id, voucherNo: r.voucher_no, voucherDate: r.voucher_date, dueDate: r.due_date || r.voucher_date,
        docType: r.doc_type || "VAT_INVOICE", side, totalAmount: total, paidAmount: paid, remainingAmount: rem,
        overdueDays: overDays, isOverdue: overDays > 0, paymentStatus: rem <= 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID",
        description: r.description || ""
      });
      byKey.set(key, cp);
    }

    return json({
      period: url.searchParams.get("period") || "3M",
      kpis: { totalReceivable, overdueReceivable, unpaidArCount, totalPayable, overduePayable, unpaidApCount, netDebtPosition: totalReceivable - totalPayable },
      agingBuckets: buckets,
      counterparties: Array.from(byKey.values()).sort((a, b) => b.remainingAmount - a.remainingAmount)
    });
  }

  // 7. Cash Dashboard & Vouchers
  if (path === "/cash/dashboard" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT voucher_type, payment_channel, total_amount FROM vouchers").all();
    let cashIn = 0, cashOut = 0, bankIn = 0, bankOut = 0;
    for (const r of results as any[]) {
      const amt = Number(r.total_amount || 0);
      if (r.voucher_type === "PT") cashIn += amt;
      if (r.voucher_type === "PC") cashOut += amt;
      if (r.voucher_type === "BC") bankIn += amt;
      if (r.voucher_type === "BN") bankOut += amt;
    }
    return json({
      rawCashBalance: cashIn - cashOut,
      rawBankBalance: bankIn - bankOut,
      cashIn, cashOut, bankIn, bankOut
    });
  }

  if (path === "/cash/vouchers" && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT * FROM vouchers WHERE voucher_type IN ('PT','PC','BC','BN') ORDER BY voucher_date DESC"
    ).all();
    return json(results.map(mapVoucher));
  }

  if (path === "/cash/unpaid-invoices" && method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT * FROM vouchers WHERE voucher_type IN ('HDB','PCN','HDM') AND payment_status != 'PAID' ORDER BY voucher_date DESC"
    ).all();
    return json(
      results.map((r: any) => ({
        id: r.id,
        voucherNo: r.voucher_no,
        voucherType: r.voucher_type,
        voucherDate: r.voucher_date,
        dueDate: r.due_date || r.voucher_date,
        counterpartyName: r.counterparty_name || r.supplier_name || "",
        totalAmount: Number(r.total_amount || 0),
        paidAmount: Number(r.paid_amount || 0),
        remainingAmount: Math.max(0, Number(r.total_amount || 0) - Number(r.paid_amount || 0)),
        direction: r.voucher_type === "HDB" ? "IN" : "OUT",
        description: r.description || ""
      }))
    );
  }

  // 8. Cost Accounting Summary (full shape matching cost-accounting-screen.tsx)
  if (path === "/cost-accounting/summary" && method === "GET") {
    const [{ results: vouchers }, { results: batches }, { results: assets }] = await Promise.all([
      env.DB.prepare("SELECT * FROM vouchers").all(),
      env.DB.prepare("SELECT * FROM production_batches ORDER BY batch_date DESC").all(),
      env.DB.prepare("SELECT * FROM fixed_assets").all()
    ]);
    let crudeOilRevenue = 0, crudeOilKgSold = 0, filteredOilRevenue = 0, filteredOilKgSold = 0;
    let byproductRevenue = 0, byproductKgSold = 0;
    let rawMaterialCost = 0, processingCostTotal = 0, overheadCost = 0;
    let outputVatSubtotal = 0, outputVatTotal = 0, outputVatCount = 0;
    let inputVatSubtotal = 0, inputVatTotal = 0, inputVatCount = 0;

    for (const v of vouchers as any[]) {
      const amt = Number(v.total_amount || 0);
      const sub = Number(v.subtotal || amt);
      const vat = Number(v.vat_amount || 0);
      if (v.voucher_type === "HDB") {
        const qty = Number(v.quantity || 0);
        if (v.product_type === "FILTERED_OIL") { filteredOilRevenue += amt; filteredOilKgSold += qty; }
        else if (v.product_type === "CRUDE_OIL") { crudeOilRevenue += amt; crudeOilKgSold += qty; }
        else { byproductRevenue += amt; byproductKgSold += qty; }
        if (vat > 0) { outputVatSubtotal += sub; outputVatTotal += vat; outputVatCount++; }
      } else if (v.voucher_type === "PCN" || v.voucher_type === "HDM") {
        if (v.cost_category === "RAW_MATERIAL") rawMaterialCost += amt;
        else if (v.cost_category === "OVERHEAD") overheadCost += amt;
        else processingCostTotal += amt;
        if (vat > 0) { inputVatSubtotal += sub; inputVatTotal += vat; inputVatCount++; }
      }
    }

    const totalRevenue = crudeOilRevenue + filteredOilRevenue + byproductRevenue;
    const totalCrudeOilKg = (batches as any[]).reduce((s, b) => s + Number(b.crude_oil_kg || 0), 0);
    const totalRawKg = (batches as any[]).reduce((s, b) => s + Number(b.raw_material_kg || 0), 0);
    const totalByproductKg = (batches as any[]).reduce((s, b) => s + Number(b.byproduct_kg || 0), 0);
    const totalCrudeOilLiters = Number((totalCrudeOilKg / 0.915).toFixed(1));
    const totalNetCost = Math.max(0, rawMaterialCost + processingCostTotal + overheadCost - byproductRevenue);
    const unitCostPerKg = totalCrudeOilKg > 0 ? Math.round(totalNetCost / totalCrudeOilKg) : 0;
    const targetUnitCost = DEFAULT_SETTINGS.targetUnitCostPerKg;
    const monthlyDepreciation = (assets as any[]).reduce((s, a) => s + Number(a.monthly_depreciation || 0), 0) || 35000000;
    const periodDepreciation = monthlyDepreciation * 3;
    const totalOperatingCost = rawMaterialCost + processingCostTotal + overheadCost;
    const grossProfit = totalRevenue - totalOperatingCost;
    const ebt = grossProfit - periodDepreciation;

    return json({
      period: url.searchParams.get("period") || "3M",
      workshop: DEFAULT_SETTINGS,
      kpis: {
        totalNetCost,
        totalCrudeOilKg,
        totalCrudeOilLiters,
        totalRawKg,
        totalByproductKg,
        unitCostPerKg,
        unitCostPerLiter: Math.round(unitCostPerKg * 0.915),
        targetUnitCost,
        unitCostVariance: unitCostPerKg - targetUnitCost,
        varianceStatus: unitCostPerKg <= targetUnitCost ? "EXCELLENT" : "WARNING",
        rawMaterialCostTotal: rawMaterialCost,
        processingCostTotal,
        overheadCostTotal: overheadCost,
        byproductRecoveryTotal: byproductRevenue,
        oilYieldRateAvg: totalRawKg > 0 ? Number(((totalCrudeOilKg / totalRawKg) * 100).toFixed(2)) : 0,
        batchCount: batches.length
      },
      costElements: [
        { id: "ce-raw", code: "621", name: "Chi phí nguyên liệu trực tiếp (Cơm dừa)", category: "RAW_MATERIAL", actualAmount: rawMaterialCost, targetAmount: rawMaterialCost, unitRate: totalCrudeOilKg > 0 ? Math.round(rawMaterialCost / totalCrudeOilKg) : 0, targetUnitRate: 14500, description: "Thu mua cơm dừa thương lái", note: "Phân bổ trực tiếp theo mẻ" },
        { id: "ce-proc", code: "627", name: "Chi phí sản xuất & vận hành xưởng", category: "PROCESSING", actualAmount: processingCostTotal, targetAmount: processingCostTotal, unitRate: totalCrudeOilKg > 0 ? Math.round(processingCostTotal / totalCrudeOilKg) : 0, targetUnitRate: 5500, description: "Điện 3 pha, nhân công, bảo trì, màng lọc", note: "Phân bổ theo sản lượng dầu" },
        { id: "ce-ovh", code: "642", name: "Chi phí quản lý & chi phí khác", category: "OVERHEAD", actualAmount: overheadCost, targetAmount: overheadCost, unitRate: totalCrudeOilKg > 0 ? Math.round(overheadCost / totalCrudeOilKg) : 0, targetUnitRate: 1500, description: "Chi phí quản lý chung", note: "Phân bổ theo kỳ" }
      ],
      recentBatches: batches.map((b: any) => {
        const mapped = mapBatch(b);
        const totalCost = Math.round(mapped.crudeOilKg * mapped.unitCostPerKg);
        return {
          ...mapped,
          rawMaterialCost: Math.round(totalCost * 0.72),
          processingCost: Math.round(totalCost * 0.28),
          totalCost
        };
      }),
      batches: batches.map((b: any) => {
        const mapped = mapBatch(b);
        const totalCost = Math.round(mapped.crudeOilKg * mapped.unitCostPerKg);
        return {
          ...mapped,
          rawMaterialCost: Math.round(totalCost * 0.72),
          processingCost: Math.round(totalCost * 0.28),
          totalCost
        };
      }),
      pnl: {
        crudeOilRevenue, crudeOilKgSold, filteredOilRevenue, filteredOilKgSold,
        byproductRevenue, byproductKgSold, totalRevenue,
        rawMaterialCost, processingCostEp: processingCostTotal, processingCostLoc: 0, processingCostOther: 0,
        processingCostTotal, overheadCost, totalOperatingCost,
        grossProfit, ebitda: grossProfit, monthlyDepreciation, depreciationMonths: 3, periodDepreciation,
        ebt, netMarginPct: totalRevenue > 0 ? Number(((ebt / totalRevenue) * 100).toFixed(1)) : 0
      },
      vatSummary: {
        outputVatSubtotal, outputVatTotal, outputVatCount,
        inputVatSubtotal, inputVatTotal, inputVatEligible: inputVatTotal, inputVatPendingUnc: 0,
        inputVatCount, inputVatPendingCount: 0, netVatPayable: outputVatTotal - inputVatTotal,
        inputVatPendingList: []
      },
      vat: {
        outputVatSubtotal, outputVatTotal, outputVatCount,
        inputVatSubtotal, inputVatTotal, inputVatEligible: inputVatTotal, inputVatPendingUnc: 0,
        inputVatCount, inputVatPendingCount: 0, netVatPayable: outputVatTotal - inputVatTotal,
        inputVatPendingList: []
      }
    });
  }

  // 9. Capital Investment
  if (path === "/capital/assets" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM fixed_assets").all();
    return json(results.map((a: any) => ({
      id: a.id, code: a.code, name: a.name, category: a.category, purchaseDate: a.purchase_date,
      originalCost: Number(a.original_cost || 0), usefulLifeMonths: Number(a.useful_life_months || 60),
      monthlyDepreciation: Number(a.monthly_depreciation || 0), status: a.status
    })));
  }

  if (path === "/capital/feasibility-summary" && method === "GET") {
    const [{ results: assets }, { results: vouchers }, { results: batches }] = await Promise.all([
      env.DB.prepare("SELECT * FROM fixed_assets").all(),
      env.DB.prepare("SELECT * FROM vouchers").all(),
      env.DB.prepare("SELECT * FROM production_batches").all()
    ]);
    const totalCapexInvested = (assets as any[]).reduce((s, a) => s + Number(a.original_cost || 0), 0) || 2430000000;
    const monthlyDepreciationTotal = (assets as any[]).reduce((s, a) => s + Number(a.monthly_depreciation || 0), 0) || 35000000;
    const totalWorkingCapitalInjected = 500000000;
    const totalCapitalContributed = totalCapexInvested + totalWorkingCapitalInjected;
    const totalCapitalCommitted = totalCapitalContributed;
    const totalRevenue = (vouchers as any[]).filter((v) => v.voucher_type === "HDB").reduce((s, v) => s + Number(v.total_amount || 0), 0);
    const totalOperatingExpense = (vouchers as any[]).filter((v) => v.voucher_type === "PCN" || v.voucher_type === "HDM").reduce((s, v) => s + Number(v.total_amount || 0), 0);
    const grossProfit = totalRevenue - totalOperatingExpense;
    const periodDepreciation = monthlyDepreciationTotal * 3;
    const operatingProfit = grossProfit - periodDepreciation;
    const netProfit = operatingProfit;
    const totalRawKg3M = (batches as any[]).reduce((s, b) => s + Number(b.raw_material_kg || 0), 0) || 724200;
    const totalOilKg3M = (batches as any[]).reduce((s, b) => s + Number(b.crude_oil_kg || 0), 0) || 153180;
    const monthlyOilKg = totalOilKg3M / 3;
    const depreciationPerKgCrudeOil = monthlyOilKg > 0 ? Math.round(monthlyDepreciationTotal / monthlyOilKg) : 0;
    const monthlyNetProfit = netProfit / 3;
    const estimatedPaybackMonths = monthlyNetProfit > 0 ? Number((totalCapexInvested / monthlyNetProfit).toFixed(1)) : 0;
    const estimatedPaybackYears = estimatedPaybackMonths > 0 ? Number((estimatedPaybackMonths / 12).toFixed(2)) : 0;
    const capitalRecoveredToDate = Math.max(0, netProfit);
    const capitalRecoveryRate = totalCapexInvested > 0 ? Number(((capitalRecoveredToDate / totalCapexInvested) * 100).toFixed(1)) : 0;
    const roiPercentage = totalCapexInvested > 0 ? Number(((netProfit / totalCapexInvested) * 100).toFixed(1)) : 0;

    return json({
      feasibility: {
        totalCapexInvested,
        totalWorkingCapitalInjected,
        totalCapitalContributed,
        totalCapitalCommitted,
        monthlyDepreciationTotal,
        depreciationPerKgCrudeOil,
        totalRevenue,
        totalOperatingExpense,
        grossProfit,
        operatingProfit,
        netProfit,
        roiPercentage,
        breakEvenMonthlyKgRaw: 24800,
        breakEvenMonthlyKgOil: 5100,
        breakEvenMonthlyRevenue: 155000000,
        currentMonthlyCapacityRate: monthlyOilKg > 0 ? Number(((monthlyOilKg / 5100) * 100).toFixed(1)) : 0,
        estimatedPaybackMonths,
        estimatedPaybackYears,
        capitalRecoveredToDate,
        capitalRecoveryRate
      },
      assets: (assets as any[]).map((a) => {
        const orig = Number(a.original_cost || 0);
        const monthly = Number(a.monthly_depreciation || 0);
        const accum = monthly * 3;
        const bookVal = Math.max(0, orig - accum);
        return {
          id: a.id,
          assetCode: a.code || a.id.slice(0, 8),
          assetName: a.name,
          category: a.category || "MACHINERY",
          acquisitionDate: a.purchase_date || "2026-01-15",
          originalCost: orig,
          usefulLifeMonths: Number(a.useful_life_months || 60),
          monthlyDepreciation: monthly,
          accumulatedDepreciation: accum,
          currentBookValue: bookVal,
          remainingValue: bookVal,
          supplierOrBrand: "Phú Hải Oil",
          status: a.status || "IN_USE"
        };
      }),
      shareholders: [
        {
          id: "sh-1",
          shareholderCode: "CD-001",
          name: "Nguyễn Văn Đạt",
          role: "FOUNDER",
          roleTitle: "Giám đốc / Cổ đông sáng lập",
          ownershipPercentage: 60,
          ownershipPercent: 60,
          committedCapital: Math.round(totalCapitalContributed * 0.6),
          contributedCapital: Math.round(totalCapitalContributed * 0.6),
          remainingCapital: 0,
          phoneNumber: "0918.223.344",
          joinDate: "2026-01-10"
        },
        {
          id: "sh-2",
          shareholderCode: "CD-002",
          name: "Cổ đông Đồng sáng lập",
          role: "INVESTOR",
          roleTitle: "Thành viên góp vốn",
          ownershipPercentage: 40,
          ownershipPercent: 40,
          committedCapital: Math.round(totalCapitalContributed * 0.4),
          contributedCapital: Math.round(totalCapitalContributed * 0.4),
          remainingCapital: 0,
          phoneNumber: "0919.334.455",
          joinDate: "2026-01-12"
        }
      ],
      contributions: [
        { id: "ct-1", shareholderId: "sh-1", shareholderName: "Nguyễn Văn Đạt", contributionDate: "2026-01-10", amount: Math.round(totalCapitalContributed * 0.6), paymentMethod: "BANK", purpose: "Góp vốn đầu tư nhà xưởng & dây chuyền ép dầu" },
        { id: "ct-2", shareholderId: "sh-2", shareholderName: "Cổ đông Đồng sáng lập", contributionDate: "2026-01-12", amount: Math.round(totalCapitalContributed * 0.4), paymentMethod: "BANK", purpose: "Góp vốn lưu động thu mua cơm dừa" }
      ]
    });
  }

  // 10. System Settings, Reset Go-Live, Alerts & Tax Lookup
  if (path === "/system/settings" && method === "GET") {
    const row = await env.DB.prepare("SELECT value FROM kv_store WHERE key = 'general_settings'").first<any>();
    return json(row ? { ...DEFAULT_SETTINGS, ...JSON.parse(row.value), ...LOCKED_COMPANY_INFO } : DEFAULT_SETTINGS);
  }

  if (path === "/system/settings" && method === "PUT") {
    if (currentUser.role !== "admin" && currentUser.role !== "director") {
      return json({ message: "Tài khoản không có quyền chỉnh sửa cấu hình hệ thống." }, 403);
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const merged = { ...DEFAULT_SETTINGS, ...body, ...LOCKED_COMPANY_INFO, updatedAt: new Date().toISOString() };
    await env.DB.prepare("INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES ('general_settings', ?, ?)")
      .bind(JSON.stringify(merged), merged.updatedAt)
      .run();
    await logActivity(env, currentUser, {
      action: "CONFIG",
      entityType: "settings",
      entityId: "general_settings",
      entityLabel: "Cấu hình chung & Định mức",
      summary: "đã cập nhật cấu hình công ty / định mức đơn giá"
    });
    return json(merged);
  }

  if (path === "/system/rbac-permissions" && method === "GET") {
    if (currentUser.role !== "admin") return json({ message: "Forbidden" }, 403);
    const row = await env.DB.prepare("SELECT value FROM kv_store WHERE key = 'rbac_permissions'").first<any>();
    return json({ permissions: row ? JSON.parse(row.value) : null });
  }

  if (path === "/system/rbac-permissions" && method === "PUT") {
    if (currentUser.role !== "admin") return json({ message: "Forbidden" }, 403);
    const body = (await request.json().catch(() => ({}))) as { permissions?: Record<string, unknown> };
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT OR REPLACE INTO kv_store (key, value, updated_at) VALUES ('rbac_permissions', ?, ?)")
      .bind(JSON.stringify(body.permissions || {}), now)
      .run();
    await logActivity(env, currentUser, {
      action: "CONFIG",
      entityType: "rbac",
      entityId: "rbac_permissions",
      entityLabel: "Phân quyền RBAC",
      summary: "đã cập nhật bảng phân quyền vai trò"
    });
    return json({ ok: true, updatedAt: now });
  }

  if (path === "/system/reset-for-golive" && method === "POST") {
    if (currentUser.role !== "admin" && currentUser.role !== "director") {
      return json({ message: "Chỉ Admin hoặc Giám đốc mới được phép Reset dữ liệu." }, 403);
    }
    await env.DB.batch([
      env.DB.prepare("DELETE FROM vouchers"),
      env.DB.prepare("DELETE FROM production_batches"),
      env.DB.prepare("DELETE FROM fixed_assets"),
      env.DB.prepare("DELETE FROM customers"),
      env.DB.prepare("DELETE FROM suppliers")
    ]);
    await logActivity(env, currentUser, {
      action: "RESET",
      entityType: "system",
      entityId: "golive-reset",
      entityLabel: "Reset Go-Live",
      summary: "đã xóa sạch dữ liệu mẫu để chuyển sang vận hành thật"
    });
    return json({ ok: true, message: "Đã xóa sạch toàn bộ dữ liệu mẫu trên Cloudflare D1! Hệ thống sẵn sàng vận hành thật." });
  }

  if (path === "/system/load-demo-data" && method === "POST") {
    if (currentUser.role !== "admin" && currentUser.role !== "director") {
      return json({ message: "Chỉ Admin hoặc Giám đốc mới được phép nạp dữ liệu mẫu." }, 403);
    }
    const existing = await env.DB.prepare("SELECT COUNT(*) as cnt FROM vouchers").first<{ cnt: number }>();
    if ((existing?.cnt || 0) > 0) {
      return json({ ok: true, message: `Hệ thống đã có sẵn ${existing?.cnt} chứng từ mẫu. Không cần nạp lại.` });
    }
    const BATCH_SIZE = 50;
    for (let i = 0; i < DEMO_SEED_STATEMENTS.length; i += BATCH_SIZE) {
      const chunk = DEMO_SEED_STATEMENTS.slice(i, i + BATCH_SIZE).map((sql) => env.DB.prepare(sql));
      await env.DB.batch(chunk);
    }
    await logActivity(env, currentUser, {
      action: "CREATE",
      entityType: "system",
      entityId: "demo-seed",
      entityLabel: "Dữ liệu mẫu",
      summary: `đã nạp lại ${DEMO_SEED_STATEMENTS.length} bản ghi dữ liệu mẫu (tháng 10–12)`
    });
    return json({ ok: true, message: `Đã nạp lại toàn bộ ${DEMO_SEED_STATEMENTS.length} bản ghi dữ liệu mẫu (tháng 10–12)! Vui lòng tải lại trang để xem.` });
  }

  if (path === "/system/audit-logs" && method === "GET") {
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") || 20)));
    const entityType = url.searchParams.get("entityType") || url.searchParams.get("entityName") || "";
    const entityId = url.searchParams.get("entityId") || "";
    const action = url.searchParams.get("action") || "";
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();

    const clauses: string[] = [];
    const binds: any[] = [];
    if (entityType && entityType !== "ALL") {
      clauses.push("entity_type = ?");
      binds.push(entityType);
    }
    if (entityId) {
      clauses.push("entity_id = ?");
      binds.push(entityId);
    }
    if (action && action !== "ALL") {
      clauses.push("action = ?");
      binds.push(action);
    }
    if (q) {
      clauses.push("(LOWER(summary) LIKE ? OR LOWER(actor_name) LIKE ? OR LOWER(entity_label) LIKE ?)");
      binds.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const totalRow = await env.DB.prepare(`SELECT COUNT(*) as cnt FROM activity_logs ${whereSql}`).bind(...binds).first<{ cnt: number }>();
    const total = Number(totalRow?.cnt || 0);
    const offset = (page - 1) * pageSize;

    const { results } = await env.DB.prepare(
      `SELECT * FROM activity_logs ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
      .bind(...binds, pageSize, offset)
      .all<any>();

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayRow = await env.DB.prepare("SELECT COUNT(*) as cnt FROM activity_logs WHERE created_at LIKE ?").bind(`${todayStr}%`).first<{ cnt: number }>();

    const items = (results || []).map((r: any) => ({
      id: r.id,
      action: r.action,
      entityName: r.entity_type,
      entityType: r.entity_type,
      entityId: r.entity_id || "",
      entityLabel: r.entity_label || "",
      summary: r.summary,
      beforeData: null,
      afterData: r.changes_json ? JSON.parse(r.changes_json) : null,
      changes: r.changes_json ? JSON.parse(r.changes_json) : null,
      beforeRaw: null,
      afterRaw: r.changes_json || null,
      ipAddress: null,
      userAgent: null,
      requestId: null,
      createdAt: r.created_at,
      actor: {
        id: r.actor_id,
        username: r.actor_role || "user",
        fullName: r.actor_name || "Hệ thống"
      }
    }));

    return json({
      items,
      pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
      summary: {
        todayCount: Number(todayRow?.cnt || 0),
        totalEvents: total,
        entityNames: ["voucher", "batch", "supplier", "settings", "rbac", "system"],
        actions: ["CREATE", "UPDATE", "DELETE", "PAY", "RESET", "CONFIG"],
        actors: []
      }
    });
  }

  if (path === "/system/backups" && method === "GET") {
    return json({ items: [], summary: { totalCount: 0, totalBytes: 0, latestBackupAt: null } });
  }

  if (path === "/system/backup-schedule" && method === "GET") {
    return json({ enabled: false, cronTime: "23:00", retentionCount: 14, lastRunAt: null, nextRunAt: null, updatedAt: "" });
  }

  if (path === "/system/automation/alerts" && method === "GET") {
    const [{ results: vouchers }, { results: batches }] = await Promise.all([
      env.DB.prepare("SELECT * FROM vouchers WHERE voucher_type IN ('HDB','PCN','HDM')").all(),
      env.DB.prepare("SELECT * FROM production_batches WHERE oil_yield_rate < 20 ORDER BY batch_date DESC LIMIT 5").all()
    ]);
    const overdueAr = (vouchers as any[]).filter((v) => v.voucher_type === "HDB" && v.payment_status !== "PAID");
    const overdueAp = (vouchers as any[]).filter((v) => (v.voucher_type === "PCN" || v.voucher_type === "HDM") && v.payment_status !== "PAID");
    const overdueArAmount = overdueAr.reduce((s, v) => s + Math.max(0, Number(v.total_amount || 0) - Number(v.paid_amount || 0)), 0);
    const overdueApAmount = overdueAp.reduce((s, v) => s + Math.max(0, Number(v.total_amount || 0) - Number(v.paid_amount || 0)), 0);
    const targetYieldMinPct = 20;
    const lowYieldBatches = (batches as any[]).map((b) => {
      const rate = Number(b.oil_yield_rate || 0);
      return {
        id: b.id,
        batchCode: b.batch_code,
        batchDate: b.batch_date,
        supplierName: b.supplier_name || "Thương lái",
        rawMaterialKg: Number(b.raw_material_kg || 0),
        crudeOilKg: Number(b.crude_oil_kg || 0),
        oilYieldRate: rate,
        deficitPct: Number(Math.max(0, targetYieldMinPct - rate).toFixed(2))
      };
    });
    const briefingText = `[PHÚ HẢI OIL — BÁO CÁO VẬN HÀNH]\n• Công nợ phải thu chưa tất toán (TK 131): ${overdueAr.length} HĐ (${(overdueArAmount / 1_000_000).toFixed(1)} Tr đ)\n• Công nợ phải trả thương lái/NCC (TK 331): ${overdueAp.length} chứng từ (${(overdueApAmount / 1_000_000).toFixed(1)} Tr đ)\n• Mẻ ép tụt tỷ lệ thu hồi (< ${targetYieldMinPct}%): ${lowYieldBatches.length} mẻ`;
    return json({
      generatedAt: new Date().toISOString(),
      thresholds: {
        nonCashThresholdVnd: 5_000_000,
        targetYieldMinPct
      },
      debts: {
        overdueArCount: overdueAr.length,
        overdueArAmount,
        overdueApCount: overdueAp.length,
        overdueApAmount
      },
      tax: {
        pendingUncCount: 0,
        pendingUncVatAmount: 0,
        pendingUncInvoices: []
      },
      production: {
        lowYieldCount: lowYieldBatches.length,
        lowYieldBatches
      },
      briefingText,
      zaloSummary: briefingText
    });
  }

  if (path === "/system/automation/monthly-close" && method === "GET") {
    const [{ results: pcnRows }, { results: salesRows }, { results: batchRows }] = await Promise.all([
      env.DB.prepare("SELECT * FROM vouchers WHERE voucher_type = 'PCN' ORDER BY voucher_date DESC").all(),
      env.DB.prepare("SELECT * FROM vouchers WHERE voucher_type = 'HDB' ORDER BY voucher_date DESC").all(),
      env.DB.prepare("SELECT * FROM production_batches ORDER BY batch_date DESC").all()
    ]);
    const months = Array.from(
      new Set([
        ...(pcnRows as any[]).map((r) => String(r.voucher_date || "").slice(0, 7)),
        ...(salesRows as any[]).map((r) => String(r.voucher_date || "").slice(0, 7))
      ].filter(Boolean))
    ).sort().reverse();
    const selectedMonth = url.searchParams.get("month") || months[0] || new Date().toISOString().slice(0, 7);
    const rows = (pcnRows as any[])
      .filter((r) => String(r.voucher_date || "").startsWith(selectedMonth))
      .map((r) => ({
        voucherDate: r.voucher_date,
        voucherNo: r.voucher_no,
        sellerName: r.supplier_name || r.counterparty_name || "",
        sellerAddress: r.counterparty_address || "Bến Tre",
        sellerIdNo: r.counterparty_id_no || "",
        itemName: "Cơm dừa nguyên liệu",
        quantityKg: Number(r.net_weight_kg || 0),
        unitPrice: Number(r.unit_price || 0),
        totalAmount: Number(r.total_amount || 0),
        vehiclePlate: r.vehicle_plate || ""
      }));
    const totalKg = rows.reduce((s, r) => s + r.quantityKg, 0);
    const totalAmount = rows.reduce((s, r) => s + r.totalAmount, 0);

    const monthSales = (salesRows as any[]).filter((r) => String(r.voucher_date || "").startsWith(selectedMonth));
    const totalRevenue = monthSales.reduce((s, r) => s + Number(r.total_amount || 0), 0);
    const netVatPayable = monthSales.reduce((s, r) => s + Number(r.vat_amount || 0), 0);

    const monthBatches = (batchRows as any[]).filter((b) => String(b.batch_date || "").startsWith(selectedMonth));
    const rawKgSum = monthBatches.reduce((s, b) => s + Number(b.raw_material_kg || 0), 0);
    const oilKgSum = monthBatches.reduce((s, b) => s + Number(b.crude_oil_kg || 0), 0);
    const avgYieldPct = rawKgSum > 0 ? Number(((oilKgSum / rawKgSum) * 100).toFixed(2)) : 0;

    return json({
      month: selectedMonth,
      availableMonths: months,
      tndn01Summary: {
        rowCount: rows.length,
        totalKg,
        totalAmount,
        rows
      },
      financialSummary: {
        totalRevenue,
        batchCount: monthBatches.length,
        avgYieldPct,
        netVatPayable,
        pendingUncCount: 0
      }
    });
  }

  const taxMatch = path.match(/^\/tax-lookup\/([^/]+)$/);
  if (taxMatch && method === "GET") {
    const res = await fetch(`https://api.vietqr.io/v2/business/${encodeURIComponent(taxMatch[1])}`);
    const body = await res.json().catch(() => null);
    return json(body || { code: "99", desc: "Không tra cứu được MST" });
  }

  return json({ message: `Endpoint ${method} /api${path} not found` }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env);
      } catch (err: any) {
        return json({ message: err?.message || "Internal Worker Error" }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
