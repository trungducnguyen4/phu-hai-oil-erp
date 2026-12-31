# Tài liệu Phân tích Nghiệp vụ & Kỹ thuật Triển khai (BA / Forward-Deployed Engineer Spec)

| Thông tin | Chi tiết |
| :--- | :--- |
| **Tên hệ thống** | **Phú Hải Oil ERP** — Hệ thống Quản trị Xưởng Ép Dầu Dừa & Kế toán SME |
| **Repository** | `https://github.com/trungducnguyen4/phu-hai-oil-erp` |
| **Đối tượng áp dụng** | Doanh nghiệp nhỏ và vừa (SME — Chế độ Kế toán **Thông tư 133/2016/TT-BTC**) |
| **Kiến trúc lõi** | Next.js 15 + NestJS + Prisma ORM + PostgreSQL (Supabase) + Windows Desktop `.exe` |
| **Phiên bản tài liệu** | `v1.0` — Cập nhật: `12/2026` |

---

## 1. Bối cảnh Nghiệp vụ & Bài toán Thực tế (Business Context)

### 1.1. Nỗi đau vận hành tại xưởng ép dầu dừa
1. **Rủi ro thất thoát nguyên liệu & chất lượng thương lái:** Cơm dừa mua từ nhiều thương lái có độ ẩm/tỷ lệ dầu khác nhau (`18% – 23%`). Nếu không gắn phiếu cân với mẻ ép, chủ xưởng không phát hiện được thương lái giao hàng ẩm nước.
2. **Hồ sơ thuế đầu vào đặc thù nông sản:** Thu mua cơm dừa từ nông dân/thương lái cá nhân không có hóa đơn GTGT → bắt buộc lập **Bảng kê thu mua nông sản Mẫu `01/TNDN`** có đủ CCCD, địa chỉ, chữ ký Giám đốc; nếu thiếu dễ bị cơ quan thuế xuất toán toàn bộ chi phí.
3. **Tính giá thành 1 kg dầu khó chính xác:** Một mẻ ép tạo ra đồng thời **Dầu dừa (Dầu thô / Dầu lọc)** và **3 loại phụ phẩm Cám dừa (Cám nâu, Cám trắng, Cám nguyên)**, cộng với chi phí chung theo tháng (điện 3 pha, nhân công, bảo trì, màng lọc).
4. **Rời rạc giữa vận hành – công nợ – báo cáo tài chính:** Thu mua, bán hàng, thu chi ngân hàng/tiền mặt thường làm trên nhiều file Excel rời rạc, khó chốt công nợ quá hạn (TK 131 / TK 331) và khó mô phỏng thời gian thu hồi vốn đầu tư nhà xưởng/máy móc.

### 1.2. Vai trò người dùng (Personas & RBAC)
| Vai trò | `app_metadata.role` | Phạm vi nghiệp vụ chính |
| :--- | :--- | :--- |
| **Giám đốc / Chủ xưởng** | `DIRECTOR` / `ADMIN` | Toàn quyền: xem Dashboard, Xếp hạng thương lái, Công nợ, Giá thành, BCTC, Vốn đầu tư, Cấu hình chung, MFA & Backup/Restore. |
| **Kế toán trưởng / Tổng hợp** | `ACCOUNTANT` | Nhập/duyệt Hóa đơn Vào & Ra, đọc XML HĐĐT, Thu chi & Đối soát NH, Công nợ, Chốt sổ tháng, In `01/TNDN` & `Mẫu B 02 – DNN`. |
| **Thủ kho / Vận hành xưởng** | `OPERATOR` | Nhập phiếu cân cơm dừa, ghi nhận mẻ ép/lọc, theo dõi tồn kho nguyên liệu & thành phẩm. |

---

## 2. Luồng Nghiệp vụ Khép kín (End-to-End Workflow)

```mermaid
flowchart TD
    subgraph P1["1. ĐẦU VÀO & THU MUA (/modules/purchasing)"]
        A1["Phiếu cân Cơm dừa<br/>(Không VAT — Mẫu 01/TNDN)"]
        A2["Hóa đơn Chi phí có VAT<br/>(Điện, Màng lọc, Bảo trì — Đọc XML)"]
    end

    subgraph P2["2. KHO & ÉP LỌC (/modules/inventory)"]
        B1["Mẻ Ép & Lọc Dầu<br/>Cơm dừa → Dầu thô/Lọc + 3 loại Cám"]
        B2["Xếp hạng Thương lái<br/>Bar Chart % Thu hồi dầu vs Định mức 20%"]
    end

    subgraph P3["3. ĐẦU RA & DÒNG TIỀN (/modules/sales, /cash, /receivables)"]
        C1["Hóa đơn GTGT Đầu ra<br/>Ký hiệu 1C26TPH • Số 8 chữ số"]
        C2["Thu chi Tiền mặt & Ngân hàng<br/>Đối soát sao kê (20 NH Việt Nam)"]
        C3["Công nợ TK 131 / TK 331<br/>Tuổi nợ • Top 5 dư nợ • Tất toán 1 chạm"]
    end

    subgraph P4["4. KẾ TOÁN THUẾ & QUẢN TRỊ VỐN (/accounting, /capital-investment)"]
        D1["Giá thành 1 kg dầu & Tờ khai VAT"]
        D2["BCTC Mẫu B 02 – DNN (TT 133/2016)"]
        D3["Đường hoàn vốn T0–T12 & Giả lập kịch bản"]
    end

    A1 -->|Tự động gắn Mẻ/Lô ép| B1
    A2 -->|Tự động phân bổ Kỳ/Tháng| D1
    B1 --> B2
    B1 --> C1
    A1 --> C3
    A2 --> C3
    C1 --> C3
    C3 <--> C2
    B1 --> D1
    C1 --> D1
    D1 --> D2
    D1 --> D3
```

---

## 3. Quy tắc Nghiệp vụ & Tiêu chí Nghiệm thu (BA Business Rules)

### 3.1. Quy tắc Phân bổ Chi phí & Tính Giá thành
- **Tự động phân bổ ngầm (Auto-Allocation):**
  - `costCategory === "RAW_MATERIAL"` (Cơm dừa) → tự gán `allocationMode = "BATCH"` (cộng trực tiếp vào mẻ ép).
  - `costCategory === "PROCESSING" | "OVERHEAD"` (Điện, nước, nhân công, bảo trì, bao bì, chi phí khác) → tự gán `allocationMode = "PERIOD"` (phân bổ theo tỷ lệ sản lượng dầu của kỳ).
- **Công thức Hiệu suất & Giá thành:**
  $$\text{Tỷ lệ thu hồi dầu (\% Yield)} = \frac{\text{Sản lượng dầu thô (kg)}}{\text{Khối lượng cơm dừa đưa vào ép (kg)}} \times 100\%$$
  - Phân loại thương lái: `>= 22%` (*Xuất sắc*), `20% – <22%` (*Đạt chuẩn*), `18% – <20%` (*Tối thiểu*), `< 18%` (*Kém / Ẩm nước*).
  - Quy đổi thể tích dầu chuẩn: `1 lít dầu dừa ≈ 0,915 kg` (cấu hình được tại `/modules/system`).
  $$\text{Giá thành 1 kg dầu} = \frac{\text{Chi phí nguyên liệu} + \text{Chi phí vận hành phân bổ} - \text{Doanh thu thu hồi cám dừa}}{\text{Tổng sản lượng dầu thu hồi (kg)}}$$

### 3.2. Quy tắc Tuân thủ Pháp luật Việt Nam (Statutory Compliance)
| Hạng mục | Chuẩn pháp lý | Quy tắc bắt buộc trong hệ thống |
| :--- | :--- | :--- |
| **Báo cáo KQHDKD** | **TT 133/2016/TT-BTC** (SME) | In **Mẫu số B 02 – DNN**, khổ A4 dọc, font `Times New Roman`, căn số `tabular-nums`, đơn vị tính *Đồng Việt Nam*. |
| **Hóa đơn GTGT điện tử** | **NĐ 70/2025/NĐ-CP** & **TT 32/2025/TT-BTC** | Góc trên phải gộp `Ký hiệu: 1C26TPH` (7 ký tự) và `Số:` chuẩn **8 chữ số** (`00000051`); tách riêng dòng `Họ tên người mua hàng` và `Tên đơn vị`; hỗ trợ CCCD/Định danh cá nhân; có khung `Signature Valid`. |
| **Bảng kê thu mua nông sản** | **TT 78/2014/TT-BTC** & **TT 96/2015/TT-BTC** | Mẫu **01/TNDN** (in từng phiếu & tổng hợp tháng khổ A4 ngang), đầy đủ MST, địa chỉ nơi tổ chức thu mua, CCCD/CMT người bán, tổng tiền bằng chữ (`... đồng`), cam kết Giám đốc. |
| **Thanh toán không dùng tiền mặt** | **Luật Thuế GTGT 48/2024/QH15** | Ngưỡng cảnh báo mặc định **`5.000.000 đ`** (hiệu lực 01/07/2025), cấu hình tại `GeneralSettings.nonCashThresholdVnd`. |
| **Định dạng số & Tiền bằng chữ** | **Luật Kế toán 88/2015/QH13** | Dấu chấm `.` phân cách hàng nghìn, dấu phẩy `,` cho thập phân (`vi-VN`); số tiền bằng chữ kết thúc bằng `"đồng"`. |

---

## 4. Kiến trúc Kỹ thuật & Hợp đồng API (FDE Architecture)

### 4.1. Cấu trúc Monorepo
```text
phu-hai-oil-erp/
├── apps/
│   ├── api/                 # NestJS REST API (Port 4000) — ValidationPipe, Security Headers, Rate Limiter
│   └── web/                 # Next.js 15 Pages Router (Port 3000) — Phú Hải Oil Obsidian & Champagne Gold UI
├── packages/domain/         # Shared TypeScript interfaces & enums
├── prisma/                  # PostgreSQL schema & migrations (55 bảng dữ liệu)
├── supabase/config.toml     # Khai báo Auth Rate Limits, Cloudflare Turnstile & TOTP MFA
├── desktop-exe/             # Windows Local Desktop Launcher (PhuHaiOil-ERP.exe + build-exe.ps1)
└── docs/                    # Tài liệu kỹ thuật & BA/FDE Spec
```

### 4.2. Bề mặt API Cốt lõi (`/api/*`)
| Nhóm API | Endpoint chính | Vai trò |
| :--- | :--- | :--- |
| **Auth** | `GET /api/auth/me` | Xác thực JWT qua JWKS Supabase, trả về thông tin user & role từ `app_metadata`. |
| **Thu mua** | `GET/POST/PUT/DELETE /api/purchasing/invoices`, `GET /check-duplicate`, `POST /upload`, `POST /:id/create-payment` | Quản lý phiếu cân & hóa đơn đầu vào, chống nhập trùng, đính kèm PDF/XML/ảnh, sinh phiếu chi/UNC. |
| **Sản xuất & Kho** | `GET/POST /api/production/batches`, `GET /api/production/supplier-yields` | Ghi nhận mẻ ép, tồn kho cơm dừa/dầu/cám và xếp hạng `% Yield` thương lái. |
| **Bán hàng** | `GET/POST /api/sales/invoices`, `POST /:id/payment`, `GET /api/tax-lookup/:taxCode` | Lập HĐĐT đầu ra, ghi nhận thu tiền (PT/BC), tra cứu doanh nghiệp theo MST. |
| **Thu chi & NH** | `GET /api/cash/dashboard`, `GET/POST /api/cash/vouchers`, `POST /api/cash/bank-statements/import`, `POST /api/cash/reconciliation/match` | Sổ quỹ, sao kê ngân hàng và đối soát tự động/thủ công. |
| **Công nợ** | `GET /api/debts/summary?period=1M\|3M\|6M\|ALL` | Tổng hợp TK 131 / TK 331, tuổi nợ và chi tiết chứng từ chưa tất toán theo đối tác. |
| **Giá thành & BCTC** | `GET /api/cost-accounting/summary?period=...`, `GET /api/cost-accounting/export-package` | Tính giá thành 1 kg dầu, P&L thực tế, bảng kê VAT và đóng gói báo cáo. |
| **Vốn Đầu tư** | `GET /api/capital/feasibility-summary`, `GET/POST/PUT /api/capital/assets`, `GET/POST /api/capital/shareholders` | Quản lý TSCĐ, khấu hao, cổ đông góp vốn và dữ liệu hoàn vốn. |
| **Hệ thống & Tự động hóa** | `GET/PUT /api/system/settings`, `GET /api/system/automation/alerts`, `GET /api/system/automation/monthly-close`, `GET/POST /api/system/backups`, `GET /api/system/audit-logs` | Cấu hình chung, cảnh báo sáng/Zalo, chốt sổ tháng `01/TNDN`, sao lưu/khôi phục JSON & nhật ký kiểm toán. |

### 4.3. Kiến trúc Bảo mật (Defense-in-Depth)
1. **Xác thực JWT & Phân quyền:** `SupabaseAuthGuard` xác thực JWT từ xa bằng **JWKS** (`jose.jwtVerify`), kiểm tra chặt `issuer` và `audience: "authenticated"`, chỉ đọc quyền từ `app_metadata` (không tin `user_metadata`).
2. **Bảo vệ luồng đăng nhập (`apps/web/pages/login.tsx`):**
   - Ẩn hoàn toàn gợi ý tài khoản demo ở môi trường `production`.
   - Chuẩn hóa lỗi đăng nhập thành thông báo chung (chống User Enumeration).
   - Khóa tạm thời tăng dần (OWASP Exponential Backoff: `2s → 4s → 8s → 16s → 30s`) sau 3 lần sai.
   - Hỗ trợ **TOTP MFA (Google Authenticator / Authy)** và **Cloudflare Turnstile CAPTCHA** (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`).
3. **Bảo vệ Backend API (`apps/api/src/main.ts`):**
   - Tắt `X-Powered-By`, bật 5 **OWASP HTTP Security Headers** (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store`).
   - Bộ giới hạn tần suất `/api/*`: **`120 req / phút / IP`** (`HTTP 429` + `Retry-After`).
   - `ValidationPipe({ whitelist: true, transform: true })` loại bỏ trường lạ.
4. **Supabase Auth Cloud (`supabase/config.toml`):**
   - Rate Limits đã siết cho quy mô xưởng nội bộ: `token_refresh = 30/5p`, `sign_in_sign_ups = 15/5p`, `token_verifications = 15/5p`.
   - Chính sách mật khẩu mới tối thiểu `12` ký tự (chữ hoa + chữ thường + số), UI khuyến nghị `15` ký tự khi chưa bật MFA.

---

## 5. Cẩm nang Triển khai & Vận hành (FDE Field Playbook)

### 5.1. Hai phương án triển khai
| Tiêu chí | Phương án A: Local Desktop `.exe` (Tại xưởng) | Phương án B: Cloud Production (Đa chi nhánh / Từ xa) |
| :--- | :--- | :--- |
| **Cách chạy** | Double-click `desktop-exe/PhuHaiOil-ERP.exe` (tự khởi chạy `api:dev` + `web:dev` và mở cửa sổ Edge App vào thẳng `/login`) | Deploy `apps/web` lên Vercel / VPS Nginx HTTPS; `apps/api` lên VPS / Railway; DB trên Supabase Cloud |
| **Ưu điểm** | Dễ dùng như phần mềm cài máy, không tốn phí hosting web/API | Giám đốc xem báo cáo từ điện thoại/xa xưởng mọi lúc |
| **Yêu cầu** | Máy Windows cài sẵn Node.js 18+ & kết nối PostgreSQL | Tên miền HTTPS, bật Cloudflare Turnstile & TOTP MFA |

### 5.2. Khả năng tách khỏi Supabase (Exit / On-Premise Strategy)
Hệ thống chỉ phụ thuộc Supabase ở **2 điểm** (không dùng Edge Functions / PostgREST):
1. **Database:** Đổi 1 dòng `DATABASE_URL` sang PostgreSQL tự host (VPS Việt Nam / máy chủ LAN) → chạy `npx prisma migrate deploy` → khôi phục file backup JSON từ `/modules/system` (**~15 phút**).
2. **Auth:** Thay `SupabaseAuthGuard` bằng `@nestjs/jwt` + `bcrypt`/`argon2` dùng bảng `users`/`roles` có sẵn trong Prisma + `otplib` cho TOTP MFA (**~0,5 – 1 ngày**).

### 5.3. Quy trình Chốt sổ & Sao lưu Định kỳ (SOP)
- **Hằng ngày (08:00 sáng):** Mở `/modules/system` → tab **Tự động hóa & Chốt sổ** → xem danh sách hóa đơn sắp/quá hạn, tồn kho cơm dừa, cảnh báo mẻ ép dưới chuẩn `20%` và bấm **Copy bản tin Zalo sáng** gửi nhóm điều hành.
- **Cuối tháng:** Vào mục **Chốt sổ Tháng & Tổng hợp 01/TNDN** → chọn tháng → **In Bảng kê tổng hợp 01/TNDN (A4 ngang)** / tải CSV → bấm **Tạo bản sao lưu Chốt sổ Tháng** (tự động lưu snapshot JSON kèm SHA-256 checksum).
- **An toàn khôi phục (Pre-Restore Safety):** Trước mỗi thao tác Restore dữ liệu, hệ thống tự động tạo 1 bản backup `PRE_RESTORE` để đảm bảo không bao giờ mất dữ liệu ngoài ý muốn.

---

## 6. Rủi ro Đã nhận diện & Lộ trình Giai đoạn 2 (Roadmap)

| Hạng mục | Hiện trạng / Rủi ro | Hướng xử lý đề xuất (Phase 2) |
| :--- | :--- | :--- |
| **Tích hợp Cổng HĐĐT thật** | Hiện đã có đọc XML đầu vào & bản thể hiện A4 đầu ra | Kết nối API trực tiếp nhà cung cấp HĐĐT (MISA meInvoice / Viettel S-Invoice / VNPT) để phát hành & ký số tự động. |
| **Gói Supabase Free** | Tự tạm ngủ sau 7 ngày không truy cập; khóa tính năng *Leaked Password Protection* | Nâng lên Supabase Pro khi vận hành chính thức, hoặc chuyển sang PostgreSQL trên VPS Việt Nam. |
| **Cân điện tử (Weighbridge)** | Hiện nhập tay khối lượng từ phiếu cân | Kết nối cổng Serial/RS232 đọc số cân tự động trực tiếp vào form Phiếu cân cơm dừa. |
| **Phân quyền chi tiết theo nút** | Đã có RBAC ở mức Guard (`app_metadata.role`) | Bổ sung phân quyền ẩn/hiện nút duyệt chi & xóa chứng từ theo từng vai trò trên UI. |
