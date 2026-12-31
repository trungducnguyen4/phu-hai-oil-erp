# Sơ đồ & Đặc tả Use Case — Phú Hải Oil ERP

Tài liệu mô tả toàn bộ tác nhân (Actors), sơ đồ Use Case theo từng nhóm nghiệp vụ và bảng đặc tả ngắn gọn của hệ thống **Phú Hải Oil ERP** (`v1.0 — Local SQLite Edition`).

---

## 1. Danh sách Tác nhân (Actors)

| Tác nhân | Mã | Vai trò thực tế tại xưởng |
| :--- | :--- | :--- |
| **Giám đốc / Chủ xưởng** | `ACT-DIR` | Theo dõi hiệu quả kinh doanh, xếp hạng thương lái, công nợ, giá thành, bài toán hoàn vốn, cấu hình chung & sao lưu dữ liệu. |
| **Kế toán viên / KT Trưởng** | `ACT-ACC` | Nhập & duyệt hóa đơn đầu vào/ra, đọc XML HĐĐT, thu chi & đối soát ngân hàng, công nợ TK 131/331, chốt sổ tháng & in báo cáo (`01/TNDN`, `B 02 – DNN`). |
| **Thủ kho / Vận hành xưởng** | `ACT-OPR` | Nhập phiếu cân cơm dừa, ghi nhận mẻ ép/lọc dầu, theo dõi tồn kho nguyên liệu & thành phẩm. |
| **Hệ thống bên ngoài** | `ACT-EXT` | API tra cứu MST doanh nghiệp, VietQR API (danh sách 20 ngân hàng VN), Cổng HĐĐT / HTKK (quy trình thủ công bên ngoài). |

---

## 2. Sơ đồ Use Case Tổng thể (System Overview)

```mermaid
flowchart LR
    DIR(["Giám đốc / Chủ xưởng"])
    ACC(["Kế toán"])
    OPR(["Thủ kho / Vận hành"])
    EXT(["API Tra cứu MST / Ngân hàng"])

    subgraph SYS["HỆ THỐNG PHÚ HẢI OIL ERP"]
        UC01["UC-01: Đăng nhập & Đổi mật khẩu (JWT)"]
        UC02["UC-02: Xem Dashboard & Lịch sử Giá TB"]

        subgraph G1["Vận hành Xưởng & Sản xuất"]
            UC03["UC-03: Nhập Phiếu cân Cơm dừa (01/TNDN)"]
            UC04["UC-04: Nhập Hóa đơn VAT & Đọc XML"]
            UC05["UC-05: Ghi nhận Mẻ Ép / Lọc Dầu"]
            UC06["UC-06: Xếp hạng Thương lái (Ma trận & Bar Chart)"]
            UC07["UC-07: Lập Hóa đơn GTGT / Phiếu xuất bán"]
        end

        subgraph G2["Dòng tiền & Công nợ"]
            UC08["UC-08: Lập Phiếu Thu / Chi & Báo Có / Nợ NH"]
            UC09["UC-09: Nhập Sao kê & Đối soát Ngân hàng"]
            UC10["UC-10: Quản lý Công nợ TK 131 / 331 & Tuổi nợ"]
            UC11["UC-11: Tất toán Công nợ nhanh 1 chạm"]
        end

        subgraph G3["Kế toán Thuế, Vốn & Hệ thống"]
            UC12["UC-12: Tính Giá thành 1 kg dầu & P&L"]
            UC13["UC-13: In Mẫu B 02 – DNN (TT 133) & Đóng gói"]
            UC14["UC-14: Mô phỏng Hoàn vốn & Kịch bản Giá"]
            UC15["UC-15: Cảnh báo Sáng & Bản tin Zalo"]
            UC16["UC-16: Chốt sổ Tháng & In Tổng hợp 01/TNDN"]
            UC17["UC-17: Cấu hình Chung, Audit Log & Backup/Restore"]
        end
    end

    DIR --> UC01
    DIR --> UC02
    DIR --> UC06
    DIR --> UC10
    DIR --> UC12
    DIR --> UC13
    DIR --> UC14
    DIR --> UC15
    DIR --> UC17

    ACC --> UC01
    ACC --> UC02
    ACC --> UC03
    ACC --> UC04
    ACC --> UC07
    ACC --> UC08
    ACC --> UC09
    ACC --> UC10
    ACC --> UC11
    ACC --> UC12
    ACC --> UC13
    ACC --> UC16
    ACC --> UC17

    OPR --> UC01
    OPR --> UC03
    OPR --> UC05
    OPR --> UC06

    UC07 -.->|"Tra cứu MST"| EXT
    UC17 -.->|"Danh sách NH"| EXT
```

---

## 3. Sơ đồ Use Case Chi tiết: Luồng Thu mua → Ép lọc → Công nợ

```mermaid
flowchart TD
    OPR(["Thủ kho"])
    ACC(["Kế toán"])
    DIR(["Giám đốc"])

    UC03["UC-03: Lập Phiếu cân Cơm dừa<br/>• Auto format biển số xe<br/>• Auto gán phân bổ Mẻ/Lô ép<br/>• Chống nhập trùng"]
    UC03A["«include» Kiểm tra CCCD & Địa chỉ<br/>(Mẫu 01/TNDN)"]
    UC03B["«extend» In Bảng kê 01/TNDN A4"]
    UC05["UC-05: Ghi nhận Mẻ ép / lọc<br/>• Tính % Yield tự động<br/>• Quy đổi Lít dầu (0,915 kg/L)"]
    UC06["UC-06: Xem Ma trận & Bar Chart<br/>Sản lượng × % Thu hồi dầu"]
    UC11["UC-11: Tất toán nhanh 1 chạm<br/>(Cảnh báo UNC ≥ 5.000.000 đ)"]
    UC08["«include» Tự động sinh PT / PC / BC / BN"]

    OPR --> UC03
    OPR --> UC05
    ACC --> UC03
    ACC --> UC11
    DIR --> UC06

    UC03 --> UC03A
    UC03 -.-> UC03B
    UC03 -->|"Nguyên liệu đầu vào"| UC05
    UC05 --> UC06
    UC11 --> UC08
```

---

## 4. Bảng Đặc tả Use Case (Specification Summary)

| Mã UC | Tên Use Case | Tác nhân chính | Tiền điều kiện | Kết quả đầu ra / Quy tắc nghiệp vụ |
| :--- | :--- | :--- | :--- | :--- |
| **UC-01** | Đăng nhập & Đổi mật khẩu | Tất cả | Có tài khoản hợp lệ trong SQLite (`users`) | Xác thực `scrypt` + cấp **HS256 JWT**; khóa tạm thời tăng dần sau 3 lần sai (`2s → 30s`). |
| **UC-02** | Xem Dashboard & Lịch sử Giá TB | Giám đốc, Kế toán | Đã đăng nhập | 4 KPI cốt lõi, biểu đồ Doanh thu–Chi phí–Lãi gộp, 2 biểu đồ giá trung bình (Dầu & Cơm dừa/Cám), Top thương lái. |
| **UC-03** | Nhập Phiếu cân Cơm dừa | Thủ kho, Kế toán | Đang ở `/modules/purchasing` | Auto-format biển số xe (`59g213776` → `59G2-137.76`), tự gán phân bổ `BATCH`, cảnh báo trùng số phiếu, in **Mẫu `01/TNDN`**. |
| **UC-04** | Nhập Hóa đơn VAT & Đọc XML | Kế toán | Có file XML HĐĐT hợp lệ hoặc chứng từ giấy | Tự động điền MST, số HĐ, tiền hàng, thuế VAT; tự gán phân bổ `PERIOD`; cảnh báo **UNC** nếu ≥ `5.000.000 đ`. |
| **UC-05** | Ghi nhận Mẻ Ép / Lọc Dầu | Thủ kho | Có dữ liệu nguyên liệu đầu vào | Tính `% Yield`, lượng dầu thô/lọc, 3 loại cám dừa và giá vốn 1 kg dầu theo mẻ. |
| **UC-06** | Xếp hạng Thương lái | Giám đốc, Thủ kho | Có ≥ 1 mẻ ép | Hiển thị **Ma trận Sản lượng × Tỷ lệ dầu** (4 góc phần tư) và **Bar Chart % Yield** so với định mức `20%`. |
| **UC-07** | Lập Hóa đơn GTGT / Xuất bán | Kế toán | Đã đăng nhập | Tự động tra cứu MST khách hàng, ký hiệu chuẩn `1C26TPH`, số 8 chữ số; bản in gắn rõ nhãn **"BẢN NHÁP NỘI BỘ — CHƯA KẾT NỐI CỔNG THUẾ"**. |
| **UC-08** | Lập Phiếu Thu / Chi & NH | Kế toán | Đã đăng nhập | Đồng bộ sổ quỹ tiền mặt và số dư tài khoản ngân hàng (20 ngân hàng nội địa VN). |
| **UC-09** | Nhập Sao kê & Đối soát NH | Kế toán | Có file sao kê CSV/JSON | Khớp dòng sao kê ngân hàng với chứng từ Báo Có / Báo Nợ (thủ công hoặc tự động). |
| **UC-10** | Quản lý Công nợ & Tuổi nợ | Giám đốc, Kế toán | Có hóa đơn chưa tất toán | Tổng hợp TK 131 / TK 331, hiển thị song song **Top 5 dư nợ lớn nhất** và **Phân tích Tuổi nợ**. |
| **UC-11** | Tất toán Công nợ 1 chạm | Kế toán | Chứng từ còn dư nợ > 0 | Tự động cập nhật trạng thái `PAID` và sinh chứng từ `PT/PC/BC/BN` tương ứng bên Thu chi. |
| **UC-12** | Tính Giá thành & Lãi/Lỗ (P&L) | Giám đốc, Kế toán | Có dữ liệu thu mua, mẻ ép & bán hàng | Phân bổ chi phí vận hành theo sản lượng dầu, trừ doanh thu cám dừa để ra **giá thành 1 kg dầu**. |
| **UC-13** | In Mẫu `B 02 – DNN` & Đóng gói | Giám đốc, Kế toán | Đã chọn kỳ báo cáo | In chuẩn **Thông tư 133/2016/TT-BTC** (khổ A4 `Times New Roman`), kèm ghi chú nộp chính thức qua **HTKK / thuedientu.gdt.gov.vn**. |
| **UC-14** | Mô phỏng Hoàn vốn & Kịch bản | Giám đốc | Có dữ liệu TSCĐ & P&L | Đường hoàn vốn `T0–T12`, biểu đồ thác nước 4 cột, thanh trượt giả lập tăng/giảm giá dầu & giá dừa. |
| **UC-15** | Cảnh báo Sáng & Bản tin Zalo | Giám đốc, Kế toán | Đã đăng nhập | Tổng hợp công nợ quá hạn, tồn kho thấp, mẻ ép dưới `20%` thành 1 đoạn tin nhắn Copy gửi Zalo. |
| **UC-16** | Chốt sổ Tháng & `01/TNDN` | Kế toán | Hết tháng làm việc | In bảng kê tổng hợp `01/TNDN` khổ A4 ngang, xuất CSV và tạo snapshot backup chốt sổ tháng. |
| **UC-17** | Cấu hình, Audit & Backup | Giám đốc, Kế toán | Quyền quản trị | Đồng bộ thông tin pháp lý/ngân hàng/định mức ra toàn bộ mẫu in, xem Audit Log, sao lưu & khôi phục dữ liệu (tự tạo bản `PRE_RESTORE`). |
