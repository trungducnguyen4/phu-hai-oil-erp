# HƯỚNG DẪN SỬ DỤNG & BÀN GIAO PHẦN MỀM
# QUẢN TRỊ XƯỞNG ÉP DẦU DỪA & KẾ TOÁN — PHÚ HẢI OIL

| Thông tin | Chi tiết |
| :--- | :--- |
| **Đơn vị sử dụng** | **CÔNG TY TNHH PHÚ HẢI OIL** |
| **Chế độ kế toán** | Doanh nghiệp nhỏ và vừa (**Thông tư 133/2016/TT-BTC**) |
| **Bản trải nghiệm Online** | https://phu-hai-oil.pages.dev *(dùng dữ liệu mẫu để kiểm thử & góp ý)* |
| **Bản vận hành thật tại xưởng** | Mở bằng **`PhuHaiOil-ERP.exe`** *(lưu 100% dữ liệu trên máy tính tại xưởng, mất mạng vẫn dùng bình thường)* |
| **Ngày bàn giao** | `25/12/2026` |

---

## 1. Tài khoản đăng nhập & Ai dùng phần nào?

Hệ thống được cấp sẵn **4 tài khoản** tương ứng với 4 vị trí thực tế tại xưởng:

| Vị trí | Tên đăng nhập | Mật khẩu ban đầu | Công việc chính trên phần mềm |
| :--- | :--- | :--- | :--- |
| **Quản trị cao nhất (Admin)** | `admin1` | `admin123` | Toàn quyền hệ thống, xem **Bảng phân quyền của tất cả nhân sự**, cấu hình công ty & sao lưu dữ liệu. |
| **Giám đốc / Chủ xưởng** | `giamdoc1` | `giamdoc123` | Xem nhanh doanh thu – lãi/lỗ, biến động giá dừa/dầu, xếp hạng thương lái giao dừa tốt/xấu, công nợ quá hạn & ký duyệt bảng kê. |
| **Kế toán** | `ketoan1` | `ketoan123` | Nhập hóa đơn chi phí (có đọc file XML), lập phiếu xuất bán, thu chi – đối soát ngân hàng, theo dõi & tất toán công nợ, tính giá thành & chốt sổ tháng. |
| **Thủ kho / Vận hành xưởng** | `thukho1` | `thukho123` | Cân xe nhập cơm dừa (lập phiếu cân), ghi nhận mẻ ép/lọc hàng ngày & xem tồn kho. |

> **Lưu ý bảo mật:** Ngay sau khi nhận bàn giao, mỗi người vui lòng vào **Hệ thống → Bảo mật & Phân quyền** để **đổi sang mật khẩu riêng** (tối thiểu 8–12 ký tự).

---

## 2. Cách mở phần mềm hàng ngày

1. **Khi vận hành thật tại xưởng:** Bấm đúp vào biểu tượng **`PhuHaiOil-ERP.exe`** trên màn hình Desktop → chờ **5–10 giây**, phần mềm tự mở thẳng màn hình Đăng nhập. Cuối ngày bấm **`Tắt & Thoát`** trên khung nhỏ để tắt gọn phần mềm.
2. **Khi xem thử từ xa trên điện thoại / laptop:** Truy cập **https://phu-hai-oil.pages.dev** và đăng nhập bằng 1 trong 4 tài khoản trên.

---

## 3. Hướng dẫn nhanh từng mục trên thanh menu

| Mục trên menu | Dùng để làm gì? |
| :--- | :--- |
| **Trang chủ** | Xem tổng quan Doanh thu, Chi phí, Sản lượng dầu, Lãi gộp, **biểu đồ biến động giá trung bình** (cơm dừa, dầu thô, dầu lọc, cám dừa) và Top 4 thương lái hiệu quả nhất. |
| **Hóa đơn Vào & Thu mua** | • **Phiếu cân cơm dừa (Thương lái):** Gõ liền biển số xe (VD `59g213776` → tự đổi thành `59G2-137.76`), tự tính tiền, tự đọc số tiền bằng chữ và in **Bảng kê 01/TNDN**.<br/>• **Hóa đơn VAT chi phí:** Nhập tiền điện, nước, màng lọc, bảo trì… hoặc kéo thả file **XML** hóa đơn điện tử để máy tự điền. |
| **Kho & Công đoạn Ép/Lọc** | Ghi nhận từng mẻ ép dầu, xem tồn kho cơm dừa thô ngay trên thẻ đầu tiên, và xem **Biểu đồ Ma trận Thương lái** để biết ngay thương lái nào vừa **mua nhiều** vừa có **tỷ lệ dầu cao** (trên chuẩn `20%`). |
| **Hóa đơn Đầu ra** | Lập phiếu xuất bán **Dầu thô**, **Dầu lọc** và **3 loại cám dừa**; nhập Mã số thuế rồi bấm **Tra MST** để tự điền tên & địa chỉ khách hàng. |
| **Thu chi & Thanh toán** | Ghi nhận Phiếu thu, Phiếu chi, chuyển khoản ngân hàng (có sẵn 20 ngân hàng Việt Nam) và đối soát sao kê ngân hàng. |
| **Công nợ Thương lái & KH** | Xem ai còn nợ mình (Phải thu) và mình còn nợ ai (Phải trả), **Top 5 đối tác dư nợ lớn nhất** đặt ngay cạnh **Phân tích Tuổi nợ**, bấm **Tất toán 1 chạm** tự cập nhật sang Thu chi. |
| **Tổng hợp Chi phí & Báo cáo** | Xem **giá thành 1 kg dầu dừa thực tế**, Lãi/Lỗ thực tế, Thuế GTGT và in **Mẫu B 02 – DNN (Thông tư 133/2016)**. |
| **Vốn Đầu tư & Hiệu quả** | Xem tiến độ hoàn vốn đầu tư nhà xưởng/máy móc và kéo thanh trượt **thử tính kịch bản** khi giá dừa hoặc giá dầu lên/xuống. |
| **Danh mục & Hệ thống** | Quản lý danh sách thương lái, cài đặt thông tin công ty/ngân hàng, xem **Cảnh báo sáng + Copy bản tin Zalo**, **Chốt sổ tháng `01/TNDN`**, xem bảng phân quyền và **Sao lưu / Khôi phục dữ liệu**. |

---

## 4. 4 Lưu ý quan trọng về Thuế & Pháp lý (Để yên tâm 100%)

1. **Bảng kê thu mua cơm dừa (`Mẫu 01/TNDN`) — Dùng in nộp thuế trực tiếp:**  
   Khi mua cơm dừa từ thương lái cá nhân, nhớ điền đủ **Số CCCD** và **Địa chỉ** rồi in ra để **Giám đốc ký tay & đóng dấu mộc**.
2. **Hóa đơn GTGT đầu ra — Bản nháp nội bộ:**  
   Phần mềm hiện dùng để theo dõi doanh thu & công nợ nội bộ (có gắn rõ dòng *"BẢN NHÁP NỘI BỘ — CHƯA KẾT NỐI CỔNG THUẾ"*). Khi xuất hóa đơn chính thức cho khách, kế toán vẫn xuất trên phần mềm HĐĐT đã đăng ký với cơ quan thuế (**MISA / Viettel / VNPT…**).
3. **Báo cáo Tài chính (`Mẫu B 02 – DNN`) & Tờ khai VAT:**  
   Số liệu trên phần mềm dùng để đối chiếu nhanh. Khi nộp thuế chính thức, kế toán nhập lên **HTKK** và ký số nộp tại **`thuedientu.gdt.gov.vn`**.
4. **Thanh toán chuyển khoản từ `5.000.000 đ` trở lên:**  
   Với hóa đơn VAT mua vào từ **5 triệu đồng trở lên**, cần thanh toán bằng **Chuyển khoản (CK / UNC)** để được khấu trừ thuế GTGT hợp lệ.
5. **Bảo mật dữ liệu cá nhân (Luật An ninh mạng):**  
   Link Online (`phu-hai-oil.pages.dev`) chỉ dùng **dữ liệu mẫu để xem thử**. Khi nhập **CCCD & số liệu thật của xưởng**, luôn dùng **bản cài đặt trên máy tính tại xưởng** để toàn bộ dữ liệu nằm 100% tại Việt Nam.

---

## 5. Lịch làm việc gọn nhẹ hàng ngày & cuối tháng

- **Mỗi sáng (08:00):** Vào **Hệ thống → Tự động hóa & Chốt sổ** → xem công nợ quá hạn / cảnh báo tồn kho → bấm **Copy bản tin Zalo sáng** gửi nhóm xưởng.
- **Cuối tháng:** Vào **Chốt sổ Tháng & Tổng hợp `01/TNDN`** → chọn tháng → **In Bảng kê tổng hợp `01/TNDN`** và bấm **Tạo bản sao lưu Chốt sổ Tháng**.
- **Khi bắt đầu nhập số liệu thật:** Đăng nhập `admin1` → vào **Hệ thống → Sao lưu & Khôi phục** → bấm nút đỏ **`Reset để Vận hành thật`** để xóa sạch toàn bộ số liệu mẫu (tài khoản và thông tin công ty vẫn giữ nguyên).

---

## 6. Xác nhận Bàn giao

| ĐẠI DIỆN BÊN BÀN GIAO | ĐẠI DIỆN PHÚ HẢI OIL (TIẾP NHẬN) |
| :---: | :---: |
| *(Ký và ghi rõ họ tên)* | *(Ký và ghi rõ họ tên)* |
| <br/><br/><br/> | <br/><br/><br/> |
| Ngày: `___ / ___ / 2026` | Ngày: `___ / ___ / 2026` |
