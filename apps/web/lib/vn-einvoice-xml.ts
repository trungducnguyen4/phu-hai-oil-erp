export interface ParsedVnEInvoiceXml {
  voucherNo: string;
  voucherDate: string;
  invoiceTemplate: string;
  invoiceSeries: string;
  taxAuthorityCode: string;
  paymentMethodLabel: string;
  supplierName: string;
  taxCode: string;
  counterpartyAddress: string;
  itemName: string;
  subtotal: number;
  vatRate: number;
  vatRateLabel: string;
  vatAmount: number;
  totalAmount: number;
  suggestedCostCategory: "RAW_MATERIAL" | "PROCESSING" | "OVERHEAD";
  suggestedProcessStage?: "EP" | "LOC" | "DONG_PHUY";
  description: string;
}

function getTagText(parent: ParentNode | null | undefined, tagNames: string[]): string {
  if (!parent) return "";
  for (const tag of tagNames) {
    const el = parent.querySelector(tag);
    if (el && el.textContent && el.textContent.trim()) {
      return el.textContent.trim();
    }
  }
  return "";
}

function parseNumberSafe(val: string): number {
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function normalizePaymentMethod(raw: string): string {
  const up = raw.toUpperCase();
  if (up.includes("TM/CK") || (up.includes("TIỀN MẶT") && up.includes("CHUYỂN KHOẢN"))) return "TM/CK";
  if (up.includes("CK") || up.includes("CHUYỂN KHOẢN") || up.includes("NGÂN HÀNG")) return "CK";
  if (up.includes("TM") || up.includes("TIỀN MẶT")) return "TM";
  return "CK";
}

function parseVatRate(raw: string): { rate: number; label: string } {
  const up = (raw || "").trim().toUpperCase();
  if (!up || up === "KCT" || up.includes("KHÔNG CHỊU")) return { rate: 0, label: "KCT" };
  if (up === "KKKNT") return { rate: 0, label: "KKKNT" };
  const num = parseNumberSafe(up);
  if (num === 0) return { rate: 0, label: "0%" };
  if (num === 5) return { rate: 5, label: "5%" };
  if (num === 8) return { rate: 8, label: "8%" };
  if (num === 10) return { rate: 10, label: "10%" };
  return { rate: num, label: `${num}%` };
}

function classifyExpense(supplierName: string, itemName: string): {
  costCategory: "RAW_MATERIAL" | "PROCESSING" | "OVERHEAD";
  processStage?: "EP" | "LOC" | "DONG_PHUY";
} {
  const text = `${supplierName} ${itemName}`.toLowerCase();
  if (text.includes("cơm dừa") || text.includes("dừa khô") || text.includes("nguyên liệu dừa")) {
    return { costCategory: "RAW_MATERIAL" };
  }
  if (text.includes("lọc") || text.includes("vải lọc") || text.includes("màng") || text.includes("túi lọc")) {
    return { costCategory: "PROCESSING", processStage: "LOC" };
  }
  if (text.includes("phuy") || text.includes("can nhựa") || text.includes("bao bì") || text.includes("đóng gói")) {
    return { costCategory: "PROCESSING", processStage: "DONG_PHUY" };
  }
  if (
    text.includes("điện") ||
    text.includes("evn") ||
    text.includes("bảo trì") ||
    text.includes("sửa chữa") ||
    text.includes("máy ép") ||
    text.includes("dầu nhớt") ||
    text.includes("vòng bi")
  ) {
    return { costCategory: "PROCESSING", processStage: "EP" };
  }
  return { costCategory: "OVERHEAD" };
}

/**
 * Parse chuẩn XML Hóa đơn điện tử Việt Nam (TT 78/2021, NĐ 70/2025, TT 32/2025 - Tổng cục Thuế)
 */
export function parseVnEInvoiceXml(xmlText: string): ParsedVnEInvoiceXml {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) {
    throw new Error("Tệp XML không đúng định dạng hoặc bị lỗi cú pháp.");
  }

  const ttChung = doc.querySelector("TTChung") || doc;
  const nBan = doc.querySelector("NBan");
  const tToan = doc.querySelector("TToan") || doc;
  const firstItem = doc.querySelector("DSHHDVu HHDVu") || doc.querySelector("HHDVu");

  const rawNo = getTagText(ttChung, ["SHDon"]);
  const rawDate = getTagText(ttChung, ["NLap"]).slice(0, 10);
  const invoiceTemplate = getTagText(ttChung, ["KHMSHDon"]) || "1";
  const invoiceSeries = getTagText(ttChung, ["KHHDon"]);
  const taxAuthorityCode = getTagText(doc, ["MCCQT", "MaCQT"]);
  const paymentMethodLabel = normalizePaymentMethod(getTagText(ttChung, ["HTTToan"]));

  const supplierName = getTagText(nBan, ["Ten"]);
  const taxCode = getTagText(nBan, ["MST"]);
  const counterpartyAddress = getTagText(nBan, ["DChi"]);

  // Gather item names
  const itemEls = Array.from(doc.querySelectorAll("DSHHDVu HHDVu THHDVu, HHDVu THHDVu"));
  const itemNames = itemEls
    .map((el) => el.textContent?.trim() || "")
    .filter(Boolean);
  const itemName = itemNames.length > 0 ? itemNames.join("; ") : getTagText(firstItem, ["THHDVu"]);

  const subtotal = Math.round(parseNumberSafe(getTagText(tToan, ["TgTCThue"])));
  const vatAmount = Math.round(parseNumberSafe(getTagText(tToan, ["TgTThue"])));
  const totalAmount =
    Math.round(parseNumberSafe(getTagText(tToan, ["TgTTTBSo"]))) || subtotal + vatAmount;

  const rawVatRate =
    getTagText(tToan, ["THTTLTSuat LTSuat TSuat", "LTSuat TSuat", "TSuat"]) ||
    getTagText(firstItem, ["TSuat"]);
  const { rate: vatRate, label: vatRateLabel } = parseVatRate(rawVatRate);

  if (!rawNo && !supplierName && totalAmount <= 0) {
    throw new Error("Không tìm thấy dữ liệu Hóa đơn điện tử chuẩn Tổng cục Thuế trong file XML này.");
  }

  const { costCategory, processStage } = classifyExpense(supplierName, itemName);

  return {
    voucherNo: rawNo || `HD-${Date.now().toString().slice(-6)}`,
    voucherDate: /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : new Date().toISOString().slice(0, 10),
    invoiceTemplate,
    invoiceSeries,
    taxAuthorityCode,
    paymentMethodLabel,
    supplierName,
    taxCode,
    counterpartyAddress,
    itemName,
    subtotal: subtotal || Math.max(0, totalAmount - vatAmount),
    vatRate,
    vatRateLabel,
    vatAmount,
    totalAmount,
    suggestedCostCategory: costCategory,
    suggestedProcessStage: processStage,
    description: itemName
      ? `HĐĐT ${invoiceSeries ? `${invoiceSeries}-` : ""}${rawNo}: ${itemName}`
      : `Hóa đơn điện tử từ ${supplierName}`
  };
}

export function buildSampleVnEInvoiceXml(): string {
  const today = new Date().toISOString().slice(0, 10);
  const randNo = String(Math.floor(100000 + Math.random() * 899999)).padStart(7, "0");
  return `<?xml version="1.0" encoding="UTF-8"?>
<HDon>
  <DLHDon Id="ID1">
    <TTChung>
      <PBan>2.0.1</PBan>
      <THDon>HÓA ĐƠN GIÁ TRỊ GIA TĂNG</THDon>
      <KHMSHDon>1</KHMSHDon>
      <KHHDon>C26TDL</KHHDon>
      <SHDon>${randNo}</SHDon>
      <NLap>${today}</NLap>
      <DVTTe>VND</DVTTe>
      <TGia>1</TGia>
      <HTTToan>CK</HTTToan>
    </TTChung>
    <NDHDon>
      <NBan>
        <Ten>CÔNG TY ĐIỆN LỰC BẾN TRE</Ten>
        <MST>1300101234</MST>
        <DChi>Số 12 Đồng Khởi, Phường 2, TP. Bến Tre, Tỉnh Bến Tre</DChi>
      </NBan>
      <NMua>
        <Ten>CÔNG TY TNHH PHÚ HẢI OIL</Ten>
        <MST>1300999888</MST>
        <DChi>Ấp Tân Phú, Xã Sơn Định, Huyện Chợ Lách, Tỉnh Bến Tre</DChi>
      </NMua>
      <DSHHDVu>
        <HHDVu>
          <STT>1</STT>
          <THHDVu>Tiền điện 3 pha sản xuất máy ép dầu dừa tháng 12/2026</THHDVu>
          <DVTinh>kWh</DVTinh>
          <SLuong>5200</SLuong>
          <DGia>2500</DGia>
          <ThTien>13000000</ThTien>
          <TSuat>8%</TSuat>
        </HHDVu>
      </DSHHDVu>
      <TToan>
        <THTTLTSuat>
          <LTSuat>
            <TSuat>8%</TSuat>
            <ThTien>13000000</ThTien>
            <TThue>1040000</TThue>
          </LTSuat>
        </THTTLTSuat>
        <TgTCThue>13000000</TgTCThue>
        <TgTThue>1040000</TgTThue>
        <TgTTTBSo>14040000</TgTTTBSo>
      </TToan>
    </NDHDon>
  </DLHDon>
  <MCCQT>M1-26-C26TDL-${randNo}A9B8C7</MCCQT>
</HDon>`;
}
