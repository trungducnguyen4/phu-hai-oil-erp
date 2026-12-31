"use client";

import React, { useRef } from "react";
import { AppIcon } from "./icons";
import { numberToVietnameseWords } from "../lib/vn-money-words";
import { useGeneralSettings } from "../lib/org-settings";

export interface MonthlyTndn01Row {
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
}

export interface MonthlyTndn01ModalData {
  month: string; // YYYY-MM
  totalKg: number;
  totalAmount: number;
  rows: MonthlyTndn01Row[];
}

const FONT_STACK = '"Times New Roman", Times, serif';
const fmt = (n: number) => Math.round(n || 0).toLocaleString("vi-VN");

export function MonthlyTndn01PrintModal({
  data,
  onClose
}: {
  data: MonthlyTndn01ModalData | null;
  onClose: () => void;
}) {
  const printContentRef = useRef<HTMLDivElement>(null);
  const settings = useGeneralSettings();

  if (!data) return null;

  const [yyyy, mm] = data.month.split("-");
  const moneyWords = numberToVietnameseWords(data.totalAmount);
  const today = new Date();
  const printDay = String(today.getDate()).padStart(2, "0");
  const printMonth = String(today.getMonth() + 1).padStart(2, "0");
  const printYear = today.getFullYear();

  const handlePrintA4 = () => {
    const contentEl = printContentRef.current;
    if (!contentEl) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      return;
    }

    doc.open();
    doc.write(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>BangKe_01TNDN_Thang_${mm}_${yyyy}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm 12mm 12mm 15mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: "Times New Roman", Times, serif; color: #000000; font-size: 10.5pt; line-height: 1.35; }
    table { width: 100%; border-collapse: collapse; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
  </style>
</head>
<body>${contentEl.innerHTML}</body>
</html>`);
    doc.close();
    iframe.contentWindow.onafterprint = () => {
      setTimeout(() => iframe.parentNode && iframe.parentNode.removeChild(iframe), 300);
    };
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }, 120);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        zIndex: 10000,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        overflowY: "auto",
        padding: "20px 16px"
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          width: "100%",
          maxWidth: 1020,
          borderRadius: 10,
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.35)",
          overflow: "hidden"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 20px",
            background: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
            flexWrap: "wrap",
            gap: 8
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 14 }}>
            <AppIcon name="Printer" size={16} style={{ color: "var(--brand)" }} />
            Bảng kê tổng hợp tháng {mm}/{yyyy} — Mẫu số 01/TNDN ({data.rows.length} phiếu cân)
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="button primary" onClick={handlePrintA4} style={{ fontSize: 13 }}>
              <AppIcon name="Printer" size={15} />
              In A4 Ngang (Times New Roman)
            </button>
            <button type="button" className="button" onClick={onClose} style={{ fontSize: 13 }}>
              <AppIcon name="X" size={15} />
              Đóng
            </button>
          </div>
        </div>

        <div
          ref={printContentRef}
          style={{
            padding: "28px 36px",
            background: "#ffffff",
            color: "#000000",
            fontFamily: FONT_STACK,
            fontSize: "10.5pt",
            lineHeight: 1.4
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 6 }}>
            <div style={{ fontWeight: 700, fontSize: "11.5pt", textTransform: "uppercase" }}>
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div style={{ fontWeight: 700, fontSize: "11.5pt" }}>Độc lập – Tự do – Hạnh phúc</div>
            <div style={{ width: 170, borderBottom: "1px solid #000000", margin: "3px auto 0" }} />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
            <div style={{ textAlign: "center", fontSize: "9.5pt", lineHeight: 1.3 }}>
              <div style={{ fontWeight: 700, fontSize: "10.5pt" }}>Mẫu số: 01/TNDN</div>
              <div style={{ fontStyle: "italic" }}>(Ban hành kèm theo Thông tư số 78/2014/TT-BTC</div>
              <div style={{ fontStyle: "italic" }}>và Thông tư 96/2015/TT-BTC của Bộ Tài chính)</div>
            </div>
          </div>

          <div style={{ textAlign: "center", margin: "6px 0 12px" }}>
            <div style={{ fontSize: "13.5pt", fontWeight: 700, textTransform: "uppercase" }}>
              BẢNG KÊ THU MUA HÀNG HÓA, DỊCH VỤ MUA VÀO KHÔNG CÓ HÓA ĐƠN
            </div>
            <div style={{ fontStyle: "italic", marginTop: 2 }}>
              (Tổng hợp Tháng {mm} năm {yyyy})
            </div>
          </div>

          <div style={{ marginBottom: 10, fontSize: "10.5pt", lineHeight: 1.5 }}>
            <div><strong>- Tên doanh nghiệp:</strong> {settings.companyName}</div>
            <div><strong>- Mã số thuế:</strong> {settings.taxCode} &nbsp;&nbsp;•&nbsp;&nbsp; <strong>Địa chỉ:</strong> {settings.address}</div>
            <div><strong>- Địa chỉ nơi tổ chức thu mua:</strong> {settings.workshopAddress} &nbsp;&nbsp;•&nbsp;&nbsp; <strong>Người phụ trách thu mua:</strong> {settings.purchasingOfficerName}</div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9.5pt", marginBottom: 12 }}>
            <thead>
              <tr>
                <th rowSpan={2} style={{ ...thStyle, width: "9%" }}>Ngày, tháng, năm mua hàng</th>
                <th colSpan={3} style={thStyle}>Người bán</th>
                <th colSpan={4} style={thStyle}>Hàng hóa mua vào</th>
                <th rowSpan={2} style={{ ...thStyle, width: "10%" }}>Ghi chú (Số phiếu / Xe)</th>
              </tr>
              <tr>
                <th style={{ ...thStyle, width: "15%" }}>Tên người bán</th>
                <th style={{ ...thStyle, width: "13%" }}>Địa chỉ</th>
                <th style={{ ...thStyle, width: "10%" }}>Số CCCD / CMT</th>
                <th style={{ ...thStyle, width: "14%" }}>Tên mặt hàng</th>
                <th style={{ ...thStyle, width: "9%" }}>Số lượng (kg)</th>
                <th style={{ ...thStyle, width: "9%" }}>Đơn giá</th>
                <th style={{ ...thStyle, width: "11%" }}>Tổng giá thanh toán</th>
              </tr>
              <tr style={{ fontStyle: "italic" }}>
                <th style={numThStyle}>1</th>
                <th style={numThStyle}>2</th>
                <th style={numThStyle}>3</th>
                <th style={numThStyle}>4</th>
                <th style={numThStyle}>5</th>
                <th style={numThStyle}>6</th>
                <th style={numThStyle}>7</th>
                <th style={numThStyle}>8</th>
                <th style={numThStyle}>9</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.id}>
                  <td style={{ ...tdStyle, textAlign: "center" }}>{r.voucherDate}</td>
                  <td style={tdStyle}>{r.sellerName}</td>
                  <td style={tdStyle}>{r.sellerAddress}</td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>{r.sellerIdNo || "—"}</td>
                  <td style={tdStyle}>{r.itemName}</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(r.quantityKg)}</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{fmt(r.unitPrice)}</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{fmt(r.totalAmount)}</td>
                  <td style={tdStyle}>{r.voucherNo}{r.vehiclePlate ? ` (${r.vehiclePlate})` : ""}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={5} style={{ ...tdStyle, textAlign: "right", fontWeight: 700 }}>
                  Tổng cộng tháng {mm}/{yyyy} ({data.rows.length} phiếu):
                </td>
                <td style={{ ...tdStyle, textAlign: "right", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(data.totalKg)}
                </td>
                <td style={tdStyle} />
                <td style={{ ...tdStyle, textAlign: "right", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(data.totalAmount)}
                </td>
                <td style={tdStyle} />
              </tr>
            </tbody>
          </table>

          <div style={{ marginBottom: 14, fontSize: "10.5pt" }}>
            <strong>- Tổng giá trị hàng hóa mua vào viết bằng chữ:</strong> <em>{moneyWords}.</em>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", textAlign: "center", marginTop: 14 }}>
            <div>
              <div style={{ height: 16 }} />
              <div style={{ fontWeight: 700 }}>Người lập bảng kê</div>
              <div style={{ fontStyle: "italic", fontSize: "9.5pt" }}>(Ký, ghi rõ họ tên)</div>
              <div style={{ height: 50 }} />
              <div style={{ fontWeight: 700 }}>{settings.purchasingOfficerName}</div>
            </div>
            <div>
              <div style={{ fontStyle: "italic", fontSize: "9.5pt" }}>
                Ngày {printDay} tháng {printMonth} năm {printYear}
              </div>
              <div style={{ fontWeight: 700 }}>Giám đốc doanh nghiệp</div>
              <div style={{ fontStyle: "italic", fontSize: "9.5pt" }}>(Ký tên, đóng dấu)</div>
              <div style={{ height: 50 }} />
              <div style={{ fontWeight: 700 }}>{settings.directorName}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  border: "1px solid #000000",
  padding: "4px 5px",
  fontWeight: 700,
  textAlign: "center",
  verticalAlign: "middle",
  color: "#000000",
  background: "#ffffff"
};

const numThStyle: React.CSSProperties = {
  border: "1px solid #000000",
  padding: "2px 4px",
  fontWeight: 400,
  fontStyle: "italic",
  textAlign: "center",
  fontSize: "9pt",
  color: "#000000",
  background: "#ffffff"
};

const tdStyle: React.CSSProperties = {
  border: "1px solid #000000",
  padding: "4px 5px",
  verticalAlign: "top",
  color: "#000000",
  background: "#ffffff"
};
