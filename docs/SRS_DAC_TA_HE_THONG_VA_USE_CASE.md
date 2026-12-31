# TÀI LIỆU ĐẶC TẢ YÊU CẦU HỆ THỐNG & USE CASE (SRS)
# PHẦN MỀM QUẢN TRỊ XƯỞNG ÉP DẦU DỪA & KẾ TOÁN SME — PHÚ HẢI OIL ERP

| Thông tin | Chi tiết |
| :--- | :--- |
| **Tên hệ thống** | **Phú Hải Oil ERP** |
| **Đơn vị sử dụng** | Công ty TNHH Phú Hải Oil (Doanh nghiệp nhỏ & vừa — Thông tư 133/2016/TT-BTC) |
| **Phiên bản tài liệu** | `v1.0` — Cập nhật: `25/12/2026` |
| **Kiến trúc triển khai** | Bản vận hành thật: **SQLite (WAL) + NestJS JWT + `PhuHaiOil-ERP.exe`** (tại VN) / Bản demo: **Cloudflare Pages + D1** |

---

## 1. Ai sẽ là người tham gia hệ thống này? (Actors & Ma trận RACI)

Hệ thống có **3 nhóm người dùng nội bộ** (và **1 nhóm hệ thống bên ngoài**). Trong đó, **KẾ TOÁN CÓ THAM GIA VÀ LÀ TÁC NHÂN TRUNG TÂM**, trực tiếp phụ trách ~75% nghiệp vụ tài chính – thuế của xưởng.

### 1.1. Vai trò từng nhóm người dùng
| Tác nhân | Mã | Vai trò & Mục tiêu sử dụng |
| :--- | :--- | :--- |
| **1. Giám đốc / Chủ xưởng** | `ACT-DIR` | Nắm nhanh dòng tiền, lãi/lỗ, biến động giá dừa/giá dầu, xếp hạng thương lái giao dừa tốt/xấu, duyệt chi, theo dõi hoàn vốn đầu tư và ký đóng dấu bảng kê `01/TNDN` / BCTC. |
| **2. Kế toán (Tổng hợp / KT Trưởng)** | `ACT-ACC` | **Tác nhân chính vận hành sổ sách:** kiểm tra phiếu cân, nhập hóa đơn VAT/XML, lập hóa đơn đầu ra, quản lý thu chi & đối soát ngân hàng, theo dõi công nợ TK 131/331, tính giá thành, chốt sổ tháng `01/TNDN`, đối chiếu BCTC `B 02 – DNN` & kê khai thuế (HTKK / HĐĐT). |
| **3. Thủ kho / Vận hành xưởng** | `ACT-OPR` | Cân xe nhập cơm dừa (lập phiếu cân), ghi nhận mẻ ép/lọc dầu hàng ngày, theo dõi tồn kho cơm dừa – dầu – cám. |
| **4. Hệ thống bên ngoài** | `ACT-EXT` | API tra cứu MST doanh nghiệp, VietQR API (20 ngân hàng VN), Cổng HĐĐT (MISA/Viettel/VNPT) & Cổng Thuế (`HTKK / thuedientu.gdt.gov.vn`). |

### 1.2. Kế toán tham gia cụ thể ở đâu? (Ma trận Phân quyền theo Phân hệ)
*(Ký hiệu: **C** = Tạo/Thực hiện chính, **R** = Xem/Kiểm tra, **A** = Phê duyệt/Ký tên, **—** = Không tham gia)*

| Phân hệ / Chức năng | Thủ kho (`OPR`) | **Kế toán (`ACC`)** | Giám đốc (`DIR`) |
| :--- | :---: | :---: | :---: |
| **1. Trang chủ (`/dashboard`)** — KPI, Doanh thu/Chi phí, Lịch sử giá | — | **R** | **R** |
| **2. Phiếu cân thu mua cơm dừa (`/modules/purchasing`)** | **C** (Nhập cân) | **R / C** (Kiểm tra CCCD, in `01/TNDN`) | **A** (Ký `01/TNDN`) |
| **3. Hóa đơn VAT đầu vào & Đọc XML (`/modules/purchasing`)** | — | **C** (Trực tiếp nhập/đọc XML) | **R** |
| **4. Kho & Mẻ Ép/Lọc (`/modules/inventory`)** | **C** (Nhập mẻ ép) | **R** (Đối chiếu định mức) | **R** (Xem Ma trận thương lái) |
| **5. Hóa đơn Đầu ra (`/modules/sales`)** | — | **C** (Lập phiếu, xuất HĐĐT bên TVAN) | **R** |
| **6. Thu chi & Đối soát Ngân hàng (`/modules/cash`)** | — | **C** (Lập PT/PC/BC/BN, đối soát sao kê) | **A** (Duyệt chi lớn) |
| **7. Công nợ TK 131 / TK 331 (`/modules/receivables`)** | — | **C** (Theo dõi hạn, tất toán 1 chạm) | **R** (Xem Top 5 nợ quá hạn) |
| **8. Giá thành, P&L, VAT & BCTC (`/modules/accounting`)** | — | **C** (Chốt giá thành, đối chiếu `B 02 – DNN`) | **A** (Ký BCTC) |
| **9. Vốn Đầu tư & Hoàn vốn (`/modules/capital-investment`)** | — | **C** (Nhập TSCĐ & khấu hao) | **R** (Giả lập kịch bản) |
| **10. Chốt sổ tháng, Cấu hình & Backup (`/modules/system`)** | — | **C** (Chốt sổ `01/TNDN`, Backup) | **A** (Quản trị hệ thống) |

### 1.3. Bản đồ điểm chạm của Kế toán trong chu trình xưởng
```mermaid
flowchart LR
    T1["Thủ kho<br/>Cân cơm dừa & Nhập mẻ ép"] --> K1["Kế toán: Kiểm tra CCCD/Địa chỉ<br/>& Nhập Hóa đơn VAT (XML)"]
    K1 --> K2["Kế toán: Lập Hóa đơn Đầu ra<br/>& Phát hành qua TVAN"]
    K2 --> K3["Kế toán: Thu chi, UNC >= 5Tr<br/>& Đối soát Sao kê NH"]
    K3 --> K4["Kế toán: Tất toán Công nợ<br/>TK 131 / TK 331"]
    K4 --> K5["Kế toán: Chốt Giá thành, In 01/TNDN<br/>& Đối chiếu B 02 – DNN → Nộp HTKK"]
    K5 --> G1["Giám đốc<br/>Ký duyệt & Xem hoàn vốn"]
```

---

## 2. Đặc tả chi tiết từng Use Case (Use Case Specifications)

### UC-01: Đăng nhập & Quản lý Mật khẩu
- **Tác nhân:** Tất cả người dùng (`OPR`, `ACC`, `DIR`).
- **Tiền điều kiện:** Tài khoản đã được tạo trong bảng `users` (mặc định ban đầu `admin1`).
- **Luồng chính:**
  1. Người dùng mở `/login`, nhập Tên đăng nhập và Mật khẩu → bấm **Đăng nhập hệ thống**.
  2. Hệ thống gọi `POST /api/auth/login`, đối chiếu mật khẩu bằng `crypto.scrypt` (`timingSafeEqual`), cấp **HS256 JWT** hiệu lực 12 giờ.
  3. Lưu token vào phiên trình duyệt và chuyển hướng vào `/dashboard`.
- **Ngoại lệ:**
  - Sai thông tin: trả thông báo chung *"Tên đăng nhập hoặc mật khẩu không chính xác."* (chống đoán tài khoản).
  - Sai liên tiếp ≥ 3 lần: tự động khóa nút đăng nhập theo cấp số nhân (`2s → 4s → 8s → 16s → 30s`).
- **Hậu điều kiện:** Phiên đăng nhập được thiết lập; mọi request `/api/*` đính kèm `Authorization: Bearer <token>`.

---

### UC-02: Theo dõi Trung tâm Điều hành (Dashboard & Lịch sử Giá)
- **Tác nhân:** Giám đốc (`DIR`), Kế toán (`ACC`).
- **Tiền điều kiện:** Đã đăng nhập.
- **Luồng chính:**
  1. Chọn kỳ báo cáo (`1 Tháng`, `3 Tháng`, `6 Tháng`, `Toàn bộ`).
  2. Hệ thống hiển thị 4 thẻ KPI (Tổng Doanh thu, Tổng Chi phí & Mua vào, Sản lượng Dầu thô, Lợi nhuận gộp).
  3. Hiển thị 3 biểu đồ song song (33,33%/thẻ): **Xu hướng Doanh thu–Chi phí–Lãi gộp**, **Giá bán Dầu (Thô & Lọc)**, và **Giá thu Cơm dừa & bán Cám** (tính theo đơn giá bình quân gia quyền).
  4. Hiển thị Cân đối vật tư, Thực trạng dòng tiền và **Top 4 Thương lái hiệu quả nhất**.
- **Hậu điều kiện:** Chủ xưởng nắm được sức khỏe tài chính và biến động giá trong 5 giây.

---

### UC-03: Lập Phiếu cân Thu mua Cơm dừa (Không VAT — Mẫu 01/TNDN)
- **Tác nhân:** Thủ kho (`OPR` — nhập), Kế toán (`ACC` — kiểm tra/in `01/TNDN`), Giám đốc (`DIR` — ký duyệt).
- **Tiền điều kiện:** Đang ở `/modules/purchasing`, chế độ **Phiếu cân cơm dừa / Chi nội bộ**.
- **Luồng chính:**
  1. Hệ thống tự sinh mã phiếu cân (`PCN-...`) và kiểm tra chống trùng (`GET /api/purchasing/check-duplicate`).
  2. Chọn thương lái, nhập **Biển số xe cân** (tự động format `59g213776` → `59G2-137.76`), **Khối lượng (kg)**, **Đơn giá (đ/kg)**, **Tiền bốc xếp**, **Số CCCD**, **Địa chỉ người bán** và **Hình thức TT** (`TM`, `CK`, `TM/CK`).
  3. Hệ thống tự tính `Tổng tiền = Khối lượng × Đơn giá + Bốc xếp`, tự đọc **Số tiền bằng chữ** (kết thúc bằng `"đồng"`) và tự gán ngầm phân bổ `BATCH` (theo mẻ ép).
  4. Bấm **Lưu vào hệ thống** (`POST /api/purchasing/invoices`).
  5. Kế toán bấm nút **In 01/TNDN** để xuất bản A4 chuẩn **TT 78/2014 & TT 96/2015** trình Giám đốc ký đóng dấu.
- **Quy tắc nghiệp vụ:** Thiếu CCCD hoặc Địa chỉ người bán trên bảng kê `01/TNDN` có rủi ro bị cơ quan thuế xuất toán chi phí TNDN.

---

### UC-04: Nhập Hóa đơn Chi phí có VAT & Đọc file XML HĐĐT
- **Tác nhân:** Kế toán (`ACC`).
- **Tiền điều kiện:** Có hóa đơn VAT đầu vào (điện 3 pha, màng lọc, bảo trì, bao bì…) dạng giấy hoặc file `.xml`.
- **Luồng chính:**
  1. Chọn tab **Hóa đơn VAT chi phí** tại `/modules/purchasing`.
  2. *(Tùy chọn)* Kéo thả hoặc tải lên file **XML HĐĐT Việt Nam** → hệ thống tự trích xuất Số HĐ, Ngày lập, MST, Tên NCC, Tiền hàng, Thuế suất & Tiền VAT.
  3. Chọn **Nhóm chi phí** (*Chi phí vận hành* / *Chi phí quản lý*) → hệ thống tự gán ngầm phân bổ `PERIOD` (phân bổ theo sản lượng dầu của kỳ).
  4. Bấm **Lưu vào hệ thống**.
- **Quy tắc pháp lý:** Nếu tổng tiền thanh toán **`>= 5.000.000 đ`** (Luật Thuế GTGT 48/2024), hệ thống gắn cảnh báo **Bắt buộc thanh toán chuyển khoản (UNC)** để đủ điều kiện khấu trừ thuế GTGT đầu vào.

---

### UC-05: Ghi nhận Mẻ Ép / Lọc Dầu & Theo dõi Tồn kho
- **Tác nhân:** Thủ kho (`OPR`), Kế toán (`ACC` — đối chiếu).
- **Tiền điều kiện:** Đang ở `/modules/inventory`, tab **Mẻ Ép & Lọc Dầu**.
- **Luồng chính:**
  1. Nhập thông tin mẻ: Mã mẻ, Ngày ép, Thương lái cung cấp cơm dừa, Khối lượng cơm dừa đưa vào (kg), Dầu thô thu hồi (kg), Cám dừa (kg) và Ghi chú.
  2. Hệ thống tự động tính `% Thu hồi dầu = (Dầu thô / Cơm dừa) × 100%`, quy đổi thể tích Lít (`1 lít ≈ 0,915 kg`) và ước tính giá thành 1 kg dầu.
  3. Lưu mẻ (`POST /api/production/batches`) → cập nhật ngay 4 thẻ KPI (kèm **Tồn kho cơm dừa thô** ngay trên thẻ KPI #1) và danh sách mẻ ép.

---

### UC-06: Đánh giá & Xếp hạng Chất lượng Thương lái
- **Tác nhân:** Giám đốc (`DIR`), Thủ kho (`OPR`).
- **Tiền điều kiện:** Đã có dữ liệu mẻ ép trong kỳ.
- **Luồng chính:**
  1. Mở `/modules/inventory` → chọn tab **Đánh giá & Xếp hạng Thương lái**.
  2. Xem **Biểu đồ Ma trận Sản lượng × Tỷ lệ dầu** (4 góc phần tư: *Chủ lực*, *Tiềm năng*, *Cần lưu ý*) đặt song song với **Biểu đồ thanh ngang % Thu hồi dầu** so với đường định mức chuẩn `20%`.
  3. Xem bảng chi tiết số mẻ, tổng tấn, tổng dầu và xếp loại (`Tốt` ≥ 22%, `Đạt chuẩn` 20–22%, `Tối thiểu` 18–20%, `Thấp` < 18%).

---

### UC-07: Lập Hóa đơn Đầu ra / Phiếu xuất bán
- **Tác nhân:** Kế toán (`ACC`).
- **Tiền điều kiện:** Đang ở `/modules/sales`.
- **Luồng chính:**
  1. Chọn **Hóa đơn GTGT Điện tử** (khách doanh nghiệp) hoặc **Phiếu xuất bán lẻ / Cám dừa**.
  2. Nhập **Mã số thuế** → bấm **Tra MST** (`GET /api/tax-lookup/:taxCode`) để tự điền Tên đơn vị và Địa chỉ.
  3. Chọn sản phẩm (**Dầu thô**, **Dầu lọc**, **Cám nâu/trắng/nguyên**), Khối lượng, Đơn giá, Thuế suất VAT (`0%`, `5%`, `8%`, `10%`), Thời hạn công nợ.
  4. Lưu vào hệ thống (`POST /api/sales/invoices`) → tự động cộng vào công nợ Phải thu (TK 131).
  5. Bấm **In** để xem bản thể hiện A4 (ký hiệu `1C26TPH`, số chuẩn 8 chữ số, tách riêng `Họ tên người mua hàng` và `Tên đơn vị`).
- **Quy tắc pháp lý:** Khi chưa có **Mã CQT thật**, hệ thống bắt buộc hiển thị nhãn **"BẢN NHÁP NỘI BỘ — CHƯA KẾT NỐI CỔNG THUẾ (TVAN)"** và không đóng dấu `Signature Valid` giả. Kế toán phát hành hóa đơn chính thức trên phần mềm HĐĐT đã đăng ký (MISA/Viettel/VNPT).

---

### UC-08: Quản lý Thu chi Tiền mặt, Ngân hàng & Đối soát Sao kê
- **Tác nhân:** Kế toán (`ACC`), Giám đốc (`DIR` — duyệt chi).
- **Tiền điều kiện:** Đang ở `/modules/cash`.
- **Luồng chính:**
  1. Xem số dư Quỹ tiền mặt và Tài khoản ngân hàng.
  2. Lập **Phiếu Thu (PT)**, **Phiếu Chi (PC)**, **Báo Có NH (BC)** hoặc **Báo Nợ NH / UNC (BN)** gắn với chứng từ công nợ hoặc chi phí trực tiếp.
  3. Nhập file sao kê ngân hàng và thực hiện đối soát khớp dòng sao kê với chứng từ kế toán.

---

### UC-09: Quản lý Công nợ (TK 131 / TK 331), Tuổi nợ & Tất toán nhanh
- **Tác nhân:** Kế toán (`ACC`), Giám đốc (`DIR`).
- **Tiền điều kiện:** Đang ở `/modules/receivables`.
- **Luồng chính:**
  1. Xem 4 KPI Công nợ (Phải thu TK 131, Nợ quá hạn, Phải trả TK 331, Vị thế công nợ ròng).
  2. Xem song song **Top 5 Đối tác dư nợ lớn nhất** và bảng **Phân tích Tuổi nợ** (*Trong hạn*, *Quá hạn 1–15N*, *16–30N*, *>30N*).
  3. Chuyển qua lại 2 tab **Phải thu KH** / **Phải trả NCC**, bấm mở rộng 1 đối tác để xem từng hóa đơn.
  4. Kế toán bấm nút **Thu CK (Báo có)** / **Trả UNC (Báo nợ)** / **Tiền mặt** để tất toán nhanh 1 chạm → tự động cập nhật trạng thái `PAID` và đồng bộ sang Thu chi.

---

### UC-10: Tổng hợp Giá thành, P&L, Thuế GTGT & In Mẫu `B 02 – DNN`
- **Tác nhân:** Kế toán (`ACC`), Giám đốc (`DIR`).
- **Tiền điều kiện:** Đang ở `/modules/accounting`.
- **Luồng chính:**
  1. Chọn kỳ báo cáo (`1M`, `3M`, `6M`, `ALL`).
  2. Xem chi tiết **Giá thành 1 kg dầu dừa** (Nguyên liệu + Chi phí vận hành phân bổ − Thu hồi cám dừa) so với định mức mục tiêu.
  3. Xem tab **Lãi/Lỗ (P&L)** và **Thuế GTGT** (VAT đầu ra, VAT đầu vào đủ điều kiện, VAT phải nộp).
  4. Bấm **Xem Mẫu B 02 – DNN (TT133)** để in chuẩn A4 `Times New Roman` theo **Thông tư 133/2016/TT-BTC** (kèm lưu ý nộp chính thức qua **HTKK / thuedientu.gdt.gov.vn**).

---

### UC-11: Quản trị Vốn Đầu tư & Giả lập Kịch bản Hoàn vốn
- **Tác nhân:** Giám đốc (`DIR`), Kế toán (`ACC` — nhập TSCĐ).
- **Tiền điều kiện:** Đang ở `/modules/capital-investment`.
- **Luồng chính:**
  1. Xem **Đường hoàn vốn đầu tư (`T0–T12`)** và **Biểu đồ thác nước Cơ cấu lời – lỗ** (4 cột: Doanh thu, Chi phí, Khấu hao, Lãi ròng).
  2. Kéo 2 thanh trượt giả lập (*Nếu giá bán dầu tăng/giảm* và *Nếu giá dừa & tiền điện tăng/giảm*) hoặc bấm 3 nút nhanh (*Giá xấu / Như hiện tại / Giá tốt*) để xem ngay tiền lời dự kiến và thời gian gỡ vốn mới.
  3. Mở rộng bảng tính chi tiết & điểm hòa vốn (dành cho kế toán).

---

### UC-12: Quản lý Danh mục Thương lái & Đối tác
- **Tác nhân:** Kế toán (`ACC`), Thủ kho (`OPR`).
- **Tiền điều kiện:** Đang ở `/modules/master-data`.
- **Luồng chính:** Thêm, sửa, xóa thông tin thương lái/NCC (Tên, Mã, Phân loại, SĐT, Địa chỉ, MST, Biển số xe tự động format).

---

### UC-13: Tự động hóa Cảnh báo Sáng & Chốt sổ Tháng `01/TNDN`
- **Tác nhân:** Kế toán (`ACC`), Giám đốc (`DIR`).
- **Tiền điều kiện:** Đang ở `/modules/system` → tab **Tự động hóa & Chốt sổ**.
- **Luồng chính:**
  1. Xem danh sách cảnh báo tự động (công nợ quá hạn, hóa đơn ≥ 5 triệu chưa có UNC, mẻ ép dưới `20%`) và bấm **Copy bản tin Zalo sáng**.
  2. Chọn tháng chốt sổ → bấm **In Bảng kê tổng hợp `01/TNDN` (A4 ngang)** / tải CSV → bấm **Tạo bản sao lưu Chốt sổ Tháng**.

---

### UC-14: Cấu hình Chung, Sao lưu / Khôi phục & Chuyển chế độ Vận hành thật
- **Tác nhân:** Giám đốc (`DIR`), Kế toán (`ACC`).
- **Tiền điều kiện:** Đang ở `/modules/system`.
- **Luồng chính:**
  1. Tab **Cấu hình Chung & Định mức:** Cập nhật tên công ty, MST, địa chỉ, tài khoản ngân hàng (chọn từ 20 ngân hàng nội địa VN), Giám đốc/Kế toán trưởng, định mức giá thành & tỷ lệ thu hồi → tự đồng bộ ra toàn bộ mẫu in.
  2. Tab **Sao lưu & Khôi phục (Backup):**
     - Tạo/tải file backup `.json` hoặc khôi phục dữ liệu (hệ thống tự tạo bản `PRE_RESTORE` an toàn trước khi khôi phục).
     - Bấm **Reset để Vận hành thật** (`POST /api/system/reset-for-golive`) để xóa sạch dữ liệu mẫu khi bàn giao, hoặc **Nạp lại Dữ liệu mẫu** (`POST /api/system/load-demo-data`) khi cần trình diễn.

---

## 3. Yêu cầu Phi chức năng (Non-Functional Requirements)

| Hạng mục | Yêu cầu chuẩn hệ thống |
| :--- | :--- |
| **Hiệu năng & Offline** | Bản thật dùng **SQLite** bật `PRAGMA journal_mode = WAL`, `busy_timeout = 5000ms`, `foreign_keys = ON` — hoạt động mượt dưới < 50ms/request kể cả khi mất Internet. |
| **Bảo mật** | Mật khẩu băm `crypto.scrypt` + `timingSafeEqual`; xác thực **HS256 JWT**; 5 **OWASP HTTP Security Headers**; Rate limit API `120 req/phút/IP`; khóa tạm thời tăng dần ở màn hình đăng nhập. |
| **Chủ quyền Dữ liệu** | Tuân thủ **NĐ 13/2023/NĐ-CP & NĐ 53/2022/NĐ-CP**: dữ liệu cá nhân thật (CCCD, SĐT, địa chỉ thương lái) chỉ lưu tại Việt Nam (SQLite trên máy xưởng hoặc VPS đặt tại VN có `country: VN`); bản Cloudflare D1 chỉ dùng cho dữ liệu mẫu/staging. |
| **Sao lưu & An toàn** | Hỗ trợ sao lưu JSON định kỳ & thủ công kèm mã kiểm tra SHA-256; tự động tạo bản `PRE_RESTORE` trước khi ghi đè dữ liệu. |
