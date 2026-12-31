<div align="center">

<img src="./apps/web/public/phu-hai-oil-logo.jpg" alt="Phú Hải Oil Logo" width="96" height="96" style="border-radius: 16px;" />

# Phú Hải Oil — Hệ thống Quản trị Xưởng Ép Dầu Dừa & Kế toán SME

**Nền tảng ERP & Kế toán Giá thành chuyên biệt cho Xưởng Thu mua – Ép lọc Dầu dừa thô tại Việt Nam**  
*Tuân thủ chuẩn Doanh nghiệp nhỏ và vừa (TT 133/2016/TT-BTC), Hóa đơn điện tử (NĐ 70/2025 & TT 32/2025), Bảng kê thu mua nông sản (Mẫu 01/TNDN — TT 78/2014).*

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_Supabase-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Windows EXE](https://img.shields.io/badge/Desktop_Launcher-.EXE-9a7248?style=for-the-badge&logo=windows&logoColor=white)

</div>

---

## 1. Luồng Nghiệp vụ Khép kín (End-to-End Factory Flow)

```mermaid
flowchart LR
    A["1. Thu mua Cơm dừa<br/>Phiếu cân / 01/TNDN<br/>+ Hóa đơn VAT (XML)"] --> B["2. Kho & Công đoạn Ép/Lọc<br/>Mẻ ép • % Thu hồi dầu<br/>Dầu thô/Lọc • 3 loại Cám"]
    B --> C["3. Hóa đơn Đầu ra<br/>HĐĐT GTGT (1C26TPH)<br/>Tra cứu MST tự động"]
    A --> D["4. Thu chi & Công nợ<br/>TK 131 / TK 331<br/>Đối soát Ngân hàng"]
    C --> D
    B --> E["5. Giá thành & BCTC<br/>Mẫu B 02 – DNN (TT133)<br/>Tờ khai VAT & Đóng gói"]
    D --> E
    E --> F["6. Vốn Đầu tư & Hiệu quả<br/>Đường hoàn vốn T0–T12<br/>Giả lập giá dừa / giá dầu"]
```

---

## 2. Phân hệ Nghiệp vụ (Modules)

| Nhóm | Phân hệ | Đường dẫn | Tính năng trọng tâm |
| :--- | :--- | :--- | :--- |
| **Điều hành** | **Trang chủ (Data Insights)** | `/dashboard` | 4 KPI cốt lõi, biểu đồ **Doanh thu – Chi phí – Lãi gộp theo tháng**, cân đối vật tư & mẻ ép gần nhất. |
| **Vận hành Xưởng** | **Hóa đơn Vào & Thu mua** | `/modules/purchasing` | Nhập phiếu cân cơm dừa (không VAT) & hóa đơn chi phí VAT, **đọc tự động file XML HĐĐT Việt Nam**, chống nhập trùng, in Mẫu `01/TNDN`. |
| **Vận hành Xưởng** | **Kho & Công đoạn Ép/Lọc** | `/modules/inventory` | Ghi nhận mẻ ép, tỷ lệ thu hồi dầu (`% Yield`), biểu đồ **Bar Chart xếp hạng chất lượng thương lái** so với định mức `20%`, tồn kho thành phẩm. |
| **Vận hành Xưởng** | **Hóa đơn Đầu ra** | `/modules/sales` | Lập HĐĐT GTGT (ký hiệu `1C26TPH`, số 8 chữ số), tra cứu MST tự động, biểu đồ Donut tỷ trọng Dầu & Cám, in bản thể hiện A4. |
| **Dòng tiền** | **Thu chi & Thanh toán** | `/modules/cash` | Sổ quỹ tiền mặt, ngân hàng (20 ngân hàng nội địa VN), đối soát sao kê & chứng từ thanh toán. |
| **Dòng tiền** | **Công nợ Thương lái & KH** | `/modules/receivables` | Tổng hợp Phải thu (TK 131), Phải trả (TK 331), **Bar Chart Top 5 đối tác dư nợ lớn nhất**, phân tích tuổi nợ & tất toán 1 chạm. |
| **Kế toán & Vốn** | **Tổng hợp Chi phí & Báo cáo** | `/modules/accounting` | Tính giá thành 1 kg dầu dừa, P&L thực tế, bảng kê VAT, **in BCTC Mẫu B 02 – DNN (TT 133/2016)** chuẩn A4 `Times New Roman`. |
| **Kế toán & Vốn** | **Vốn Đầu tư & Hiệu quả** | `/modules/capital-investment` | Biểu đồ **Đường hoàn vốn**, **Thác nước Lời – Lỗ**, giả lập kịch bản biến động giá dừa / giá dầu & điểm hòa vốn. |
| **Hệ thống** | **Cấu hình, Bảo mật & Chốt sổ** | `/modules/system` | Cấu hình doanh nghiệp & định mức, **TOTP MFA (2FA)**, **Cảnh báo tự động + Báo cáo Zalo sáng**, **Chốt sổ tháng & In tổng hợp 01/TNDN**, Audit Log & Backup JSON. |

---

## 3. Tuân thủ Pháp luật Kế toán & Thuế Việt Nam

| Chứng từ / Quy định | Văn bản pháp lý | Triển khai trong hệ thống |
| :--- | :--- | :--- |
| **Báo cáo KQHDKD (SME)** | Thông tư **133/2016/TT-BTC** | Mẫu số **B 02 – DNN**, khổ A4, font `Times New Roman`, căn số `tabular-nums`, đơn vị tính Đồng Việt Nam. |
| **Hóa đơn GTGT điện tử** | **NĐ 70/2025/NĐ-CP** & **TT 32/2025/TT-BTC** | Gộp `Ký hiệu: 1C26TPH`, `Số:` 8 chữ số (`00000051`), tách dòng Người mua / Đơn vị, hỗ trợ CCCD, khung `Signature Valid`. |
| **Bảng kê thu mua nông sản** | **TT 78/2014/TT-BTC** & **TT 96/2015/TT-BTC** | Mẫu **01/TNDN** (in từng phiếu & tổng hợp tháng khổ A4 ngang), đầy đủ CCCD, địa chỉ thương lái & cam kết Giám đốc. |
| **Thanh toán không dùng tiền mặt** | **Luật Thuế GTGT 48/2024/QH15** | Ngưỡng cảnh báo mặc định **`5.000.000 đ`** (hiệu lực từ 01/07/2025), cấu hình linh hoạt tại `/modules/system`. |

---

## 4. Kiến trúc & Bảo mật

```text
phu-hai-oil-erp/
├── apps/
│   ├── api/                 # NestJS REST API (Port 4000) + Prisma ORM + Security Headers + Rate Limiter
│   └── web/                 # Next.js 15 App (Port 3000) — Phú Hải Oil Obsidian & Champagne Gold UI
├── packages/domain/         # Shared TypeScript domain types
├── prisma/                  # PostgreSQL schema & migrations
├── supabase/config.toml     # Production Auth Rate Limits, Turnstile CAPTCHA & TOTP MFA config
└── desktop-exe/             # Windows Local Desktop Launcher (PhuHaiOil-ERP.exe)
```

- **Xác thực & Phân quyền**: Supabase Auth (JWKS JWT verification, `app_metadata` RBAC), hỗ trợ **TOTP MFA (Google Authenticator / Authy)**, **Cloudflare Turnstile CAPTCHA**, khóa tạm thời tăng dần (OWASP exponential backoff) và bộ **OWASP HTTP Security Headers** + API Rate Limit (`120 req/phút/IP`).

---

## 5. Hướng dẫn Chạy Dự án (Quick Start)

### Cách 1: Chạy nhanh bằng file Desktop `.exe` (Windows)
Mở trực tiếp file:
```text
desktop-exe/PhuHaiOil-ERP.exe
```
File `.exe` sẽ tự động kiểm tra & khởi động ngầm cả **API (`4000`)** lẫn **Web (`3000`)**, rồi mở thẳng màn hình đăng nhập ở chế độ ứng dụng Desktop (có icon Phú Hải Oil trên Taskbar).

### Cách 2: Chạy bằng dòng lệnh (Developer)
```bash
# 1. Cài đặt dependencies
npm install

# 2. Cấu hình biến môi trường (sao chép từ .env.example)
cp .env.example .env

# 3. Khởi chạy đồng thời API (4000) & Web (3000)
npm run api:dev
npm run web:dev

# 4. Kiểm tra TypeScript toàn bộ monorepo
npm run typecheck
```

---

<div align="center">
  <sub>© 2026 <strong>Phú Hải Oil</strong> — Hệ thống Quản trị Xưởng Ép Dầu Dừa & Kế toán SME</sub>
</div>
