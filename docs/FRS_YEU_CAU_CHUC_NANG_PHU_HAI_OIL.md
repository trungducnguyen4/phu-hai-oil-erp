# TÀI LIỆU YÊU CẦU CHỨC NĂNG (FRS) — PHÚ HẢI OIL ERP

| Thông tin tài liệu | Chi tiết |
|---|---|
| **Đơn vị sử dụng** | CÔNG TY TNHH PHÚ HẢI OIL |
| **Mã tài liệu** | `P-PHOERP-261228-01` |
| **Phiên bản** | `1.1` |
| **Ngày tạo** | `28/12/2026` |
| **Tên tài liệu** | Tài liệu yêu cầu chức năng (FRS) — Hệ thống Quản trị Xưởng Ép Dầu Dừa & Kế toán |

---

## Tóm tắt Điều hành & Phạm vi Dự án (Dành cho Ban Lãnh đạo)

### 1. 4 Bài toán Cốt lõi Hệ thống Giải quyết
1. **Kiểm soát thất thoát dừa ẩm / ngâm nước:** Xếp hạng trực quan từng thương lái theo sản lượng giao và tỷ lệ ép ra dầu (%), tự động cảnh báo các mẻ ép dưới chuẩn (`< 20%`).
2. **Tính chính xác giá vốn 1 kg dầu & Lãi ròng tức thời:** Tự động tập hợp chi phí cơm dừa, điện 3 pha, nhân công, lọc và khấu hao máy móc chia cho sản lượng dầu thực tế.
3. **An toàn pháp lý & Tuân thủ Thuế Việt Nam:** Lập sẵn Bảng kê nông sản `Mẫu 01/TNDN`, cảnh báo hóa đơn đầu vào từ `5.000.000 đ` thiếu Ủy nhiệm chi (Luật Thuế GTGT 48/2024), in BCTC `Mẫu B 02 – DNN` (TT 133/2016) và bản mẫu Hóa đơn GTGT `NĐ 70/2025`.
4. **Quản trị Vốn đầu tư & Mô phỏng Kịch bản (Live ROI):** Chủ xưởng và Cổ đông tự kéo thanh trượt giả lập giá dừa – giá dầu – sản lượng để xem ngay lãi ròng năm và thời gian hoàn vốn.

### 2. Quy trình Vận hành Xưởng Khép kín
`[1. Cân dừa & Thu mua (Thủ kho)]` → `[2. Ép/Lọc & Ghi nhận mẻ (Thủ kho)]` → `[3. Xuất bán & HĐ đầu ra (Kế toán)]` → `[4. Thu chi & Công nợ (Kế toán)]` → `[5. Giá thành, Thuế & Lãi/Vốn (Giám đốc)]`

### 3. Phân công Nhân sự Sử dụng Hằng ngày
| Vai trò | Tài khoản | Công việc hàng ngày trên hệ thống | Thiết bị khuyên dùng |
|---|---|---|---|
| **Thủ kho & Vận hành** | `thukho1` | Cân xe cơm dừa, chụp phiếu cân, lập phiếu thu mua 01/TNDN, ghi nhận mẻ ép dầu & cám | Điện thoại (PWA) / Máy tính xưởng |
| **Kế toán Tổng hợp** | `ketoan1` | Nhập HĐ VAT (đọc XML), xuất HĐ đầu ra, lập phiếu thu/chi/UNC, theo dõi công nợ & in báo cáo thuế | Máy tính văn phòng |
| **Giám đốc / Chủ xưởng** | `giamdoc1` | Xem Dashboard doanh thu ngày, cảnh báo mẻ ép tụt dầu, theo dõi lãi/lỗ, mô phỏng ROI & chỉnh định mức giá | Điện thoại (PWA) & Máy tính |
| **Quản trị Hệ thống** | `admin1` | Quản lý tài khoản, ma trận phân quyền chi tiết, sao lưu dữ liệu & Reset chuyển sang vận hành thật | Máy tính quản trị |

### 4. Phạm vi Trong Giai đoạn 1 (In-Scope) & Ngoài Giai đoạn 1 (Out-of-Scope)
| Đã hoàn thiện & Bàn giao (Giai đoạn 1) | Chưa bao gồm / Dự kiến Giai đoạn 2 |
|---|---|
| • Quản lý trọn vòng đời: Thu mua → Ép/Lọc → Bán hàng → Thu chi → Công nợ → Giá thành → BCTC & Vốn đầu tư | • Kết nối trực tiếp cổng Hóa đơn Điện tử (TVAN) để ký số & gửi phát hành chính thức lên Cơ quan Thuế |
| • Phân quyền 4 vai trò chuẩn, bảo mật 2 lớp (2FA), nhật ký kiểm toán & sao lưu/khôi phục | • Đối chiếu sao kê ngân hàng tự động (nút hiện tạm khóa để hoàn thiện ở Giai đoạn 2) |
| • Chạy đa thiết bị (Web máy tính & Ứng dụng di động PWA cài thẳng lên iPhone/Android) | • Kết nối phần cứng trực tiếp trạm cân xe tải qua cổng nối tiếp (RS232) |
| • Nút Reset xóa sạch dữ liệu mẫu để chuyển ngay sang vận hành thật | • Lưu ý chủ quyền dữ liệu (NĐ 13/2023): bản web thử nghiệm hiện tại chỉ chứa dữ liệu mẫu; khi vận hành thật sẽ cài nội bộ tại xưởng hoặc máy chủ tại Việt Nam |

---

## Mục lục Chi tiết Use Case

- **I. Chức năng chung**
  - 1.1 Đăng nhập hệ thống
  - 1.2 Đăng xuất & Quản lý phiên làm việc
  - 1.3 Phân quyền vai trò, Điều hướng & Ứng dụng di động
- **II. Trung tâm Điều hành (Dashboard)**
  - 2.1 Tổng quan Điều hành Xưởng (Dashboard)
- **III. Vận hành Xưởng & Sản xuất**
  - 3.1 Hóa đơn Đầu vào & Thu mua Cơm dừa (Mẫu 01/TNDN & HĐ VAT)
  - 3.2 Kho & Công đoạn Ép / Lọc Dầu Dừa
  - 3.3 Hóa đơn Đầu ra & Bán hàng (HĐ GTGT NĐ 70/2025)
- **IV. Dòng tiền & Công nợ**
  - 4.1 Thu chi & Thanh toán (Quỹ Tiền mặt & Ngân hàng)
  - 4.2 Công nợ Thương lái & Khách hàng (TK 131 & TK 331)
- **V. Kế toán Thuế & Quản trị Vốn**
  - 5.1 Tổng hợp Chi phí & Tính Giá thành Đơn vị
  - 5.2 Chi phí theo Mẻ Ép (Lọc đa tiêu chí & Phân trang)
  - 5.3 Báo cáo Kết quả Kinh doanh (Lãi/Lỗ — P&L Mẫu B 02 – DNN)
  - 5.4 Bảng kê Thuế GTGT Đầu vào – Đầu ra & Đóng gói Báo cáo
  - 5.5 Vốn Đầu tư & Hiệu quả Kinh doanh (Bento ROI & Mô phỏng Live)
  - 5.6 Quản lý Máy móc & Khấu hao, Cổ đông & Lịch sử Góp vốn
- **VI. Hệ thống & Danh mục**
  - 6.1 Danh mục Thương lái, Nhà cung cấp & Khách hàng
  - 6.2 Cấu hình Chung Doanh nghiệp & Nhân sự Ký chứng từ
  - 6.3 Định mức & Đơn giá (Cấu hình Tự điền Thu mua & Mẻ ép)
  - 6.4 Bảo mật & Phân quyền chi tiết (Ma trận 4 vai trò × 5 quyền)
  - 6.5 Tự động hóa, Cảnh báo Vận hành & Chốt sổ Tháng
  - 6.6 Nhật ký Hệ thống (Audit Log), Sao lưu, Khôi phục & Reset Go-Live
  - 6.7 Quản lý Tệp đính kèm Chứng từ (Ảnh phiếu cân, PDF, XML)
- **VII. Ma trận Phân quyền Vai trò Tổng hợp (RBAC)**

---

## I. Chức năng chung

### 1.1 Đăng nhập hệ thống

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Đăng nhập hệ thống |
| **Tóm tắt** | Cho phép nhân sự xưởng (Quản trị viên, Giám đốc, Kế toán, Thủ kho) đăng nhập an toàn vào hệ thống Phú Hải Oil ERP trên máy tính hoặc điện thoại (PWA) bằng tên đăng nhập và mật khẩu; hỗ trợ xác thực 2 lớp (2FA) và cơ chế chống dò mật khẩu tự động. |
| **Luồng chính** | 1. Người dùng mở đường dẫn hệ thống trên trình duyệt web hoặc biểu tượng ứng dụng Phú Hải Oil trên màn hình chính điện thoại.<br>2. Người dùng nhập Tên đăng nhập (ví dụ: admin1, giamdoc1, ketoan1, thukho1) và Mật khẩu.<br>3. Người dùng nhấn nút “Đăng nhập hệ thống” (hoặc chọn 1 trong 4 vai trò mẫu ở khu vực “Vào nhanh theo vai trò” trên bản thử nghiệm).<br>4. Hệ thống kiểm tra thông tin đăng nhập, đối chiếu mật khẩu đã mã hóa an toàn và xác định vai trò quyền hạn của tài khoản.<br>5. Nếu tài khoản có bật bảo mật 2 lớp, hệ thống yêu cầu nhập mã xác thực 6 chữ số từ ứng dụng bảo mật trên điện thoại.<br>6. Đăng nhập thành công, hệ thống khởi tạo phiên làm việc và chuyển người dùng tới màn hình Trang chủ với danh mục chức năng đúng theo vai trò được cấp. |
| **Luồng thay thế** | A1 - Thiếu Tên đăng nhập hoặc Mật khẩu: Hệ thống đánh dấu trường bắt buộc, yêu cầu bổ sung và không thực hiện đăng nhập.<br>A2 - Sai Tên đăng nhập hoặc Mật khẩu: Hệ thống hiển thị thông báo chung “Tên đăng nhập hoặc mật khẩu không chính xác” (bảo mật, không tiết lộ tên tài khoản có tồn tại hay không) và ghi nhận số lần nhập sai.<br>A3 - Nhập sai từ 3 lần liên tiếp trở lên: Hệ thống tự động tạm khóa nút đăng nhập theo thời gian tăng dần (từ 2 giây đến tối đa 30 giây) để ngăn chặn hành vi dò mật khẩu.<br>A4 - Thử đăng nhập quá nhiều lần liên tục: Hệ thống tạm chặn truy cập và thông báo “Bạn đã thử đăng nhập quá nhiều lần. Vui lòng chờ giây lát rồi thử lại.”<br>A5 - Sai mã xác thực 2 lớp: Hệ thống giữ nguyên màn hình nhập mã, báo mã không chính xác và cho phép nhập lại. |
| **Điểm mở rộng** | Bảo mật 2 lớp (2FA); Đăng nhập nhanh 4 vai trò trên bản thử nghiệm; Cài đặt ứng dụng trực tiếp ra màn hình chính điện thoại iOS/Android. |
| **Điều kiện tiên quyết** | Người dùng đã được Quản trị Hệ thống cấp tài khoản hợp lệ đang ở trạng thái hoạt động. |
| **Điều kiện sau khi hoàn thành** | • Phiên làm việc được khởi tạo an toàn và duy trì xuyên suốt quá trình thao tác.<br>• Thanh menu điều hướng (trên máy tính và điện thoại) chỉ hiển thị đúng các phân hệ được cấp phép theo vai trò. |
| **Quy tắc nghiệp vụ** | • Tên đăng nhập và Mật khẩu là thông tin bắt buộc; mật khẩu được che dấu mặc định khi nhập.<br>• Ở môi trường vận hành chính thức, mật khẩu được mã hóa một chiều an toàn, tuyệt đối không lưu trữ dạng chữ rõ.<br>• Mỗi tài khoản gắn cố định với 1 vai trò (Quản trị viên, Giám đốc, Kế toán, Thủ kho) để kiểm soát quyền đồng bộ từ giao diện đến dữ liệu gốc. |

![Màn hình Đăng nhập Phú Hải Oil ERP (kèm 4 nút vào nhanh theo vai trò thử nghiệm)](./screenshots/frs/01-login.png)
*Màn hình Đăng nhập Phú Hải Oil ERP (kèm 4 nút vào nhanh theo vai trò thử nghiệm)*

### 1.2 Đăng xuất & Quản lý phiên làm việc

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Đăng xuất tài khoản |
| **Tóm tắt** | Cho phép người dùng kết thúc an toàn phiên làm việc trên máy tính dùng chung tại xưởng hoặc trên điện thoại, bảo vệ dữ liệu tài chính và quay về màn hình đăng nhập. |
| **Luồng chính** | 1. Người dùng quan sát khu vực tài khoản ở góc trên bên phải màn hình (hiển thị tên và viết tắt vai trò: AD / GĐ / KT / TK).<br>2. Người dùng nhấn nút “Đăng xuất”.<br>3. Hệ thống xóa toàn bộ thông tin phiên đăng nhập đang lưu trên thiết bị.<br>4. Hệ thống tự động chuyển người dùng về màn hình Đăng nhập. |
| **Luồng thay thế** | A1 - Phiên làm việc đã hết hạn (quá 12 giờ không đăng nhập lại) trước khi người dùng bấm Đăng xuất: Hệ thống tự động đưa về màn hình Đăng nhập mà không phát sinh lỗi.<br>A2 - Người dùng bấm nút Quay lại trên trình duyệt sau khi đã đăng xuất: Hệ thống tự phát hiện phiên đã kết thúc và yêu cầu đăng nhập lại. |
| **Điểm mở rộng** | Không có. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập vào hệ thống. |
| **Điều kiện sau khi hoàn thành** | • Phiên làm việc kết thúc hoàn toàn; muốn tiếp tục sử dụng người dùng phải đăng nhập lại. |
| **Quy tắc nghiệp vụ** | • Mỗi phiên làm việc có thời hạn tự động 12 giờ nhằm đảm bảo an toàn thông tin tài chính nếu nhân sự quên đăng xuất.<br>• Trên điện thoại, thanh tiêu đề trên cùng được tinh gọn 1 hàng gồm biểu tượng vai trò và nút Đăng xuất để thao tác nhanh gọn. |

### 1.3 Phân quyền vai trò, Điều hướng & Ứng dụng di động

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Kiểm soát phân quyền truy cập & Điều hướng đa thiết bị |
| **Tóm tắt** | Hệ thống tự động ẩn/hiện menu chức năng theo đúng thẩm quyền của 4 vị trí công việc trong xưởng (trên cả máy tính lẫn thanh điều hướng đáy cho điện thoại) và tự động ngăn chặn mọi hành vi truy cập vượt quyền. |
| **Luồng chính** | 1. Ngay sau khi đăng nhập, hệ thống đọc vai trò của người dùng và chỉ hiển thị những phân hệ thuộc phạm vi phụ trách.<br>2. Trên máy tính, người dùng chuyển đổi phân hệ qua thanh menu bên trái (có thể thu gọn để mở rộng vùng xem bảng biểu).<br>3. Trên điện thoại, người dùng thao tác một tay dễ dàng qua thanh điều hướng đáy cố định (Trang chủ, Thu mua, Kho/Ép, Thu chi hoặc Danh mục, và nút Thêm để mở toàn bộ menu).<br>4. Khi người dùng thực hiện các thao tác lưu, sửa, xóa hoặc đổi cấu hình, hệ thống kiểm tra lại thẩm quyền ở máy chủ trước khi cho phép ghi nhận. |
| **Luồng thay thế** | A1 - Người dùng nhập trực tiếp đường dẫn của màn hình không thuộc thẩm quyền (ví dụ Thủ kho mở màn hình Hệ thống hoặc Thu chi): Hệ thống lập tức chặn nội dung, hiển thị thông báo “Không có quyền truy cập phân hệ này” kèm nút quay về Trang chủ.<br>A2 - Tài khoản không đủ thẩm quyền gửi yêu cầu chỉnh sửa cấu hình hoặc phân quyền: Hệ thống từ chối thực thi và báo lỗi không đủ quyền.<br>A3 - Người dùng cài ứng dụng lên màn hình chính điện thoại (iOS/Android): Ứng dụng mở toàn màn hình như phần mềm di động gốc, tự động chừa khoảng an toàn cho tai thỏ và thanh cử chỉ dưới đáy. |
| **Điểm mở rộng** | Cài đặt ứng dụng lên màn hình chính điện thoại (không cần qua kho ứng dụng App Store/CH Play); tự động điều chỉnh cỡ chữ ô nhập liệu giúp nhập cân dừa trên iPhone không bị phóng to màn hình. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và được phân 1 trong 4 vai trò chuẩn của xưởng. |
| **Điều kiện sau khi hoàn thành** | • Mỗi nhân sự chỉ nhìn thấy và thao tác đúng phần việc của mình, đảm bảo bảo mật số liệu doanh thu, lợi nhuận và vốn đầu tư. |
| **Quy tắc nghiệp vụ** | • Quản trị Hệ thống (admin1): Toàn quyền sử dụng 10 phân hệ, cấu hình bảng phân quyền, thiết lập hệ thống, sao lưu và Reset chuyển sang vận hành thật.<br>• Giám đốc / Chủ xưởng (giamdoc1): Xem và điều hành toàn bộ 10 phân hệ, duyệt báo cáo, theo dõi vốn đầu tư và chỉnh định mức giá; không can thiệp vào bảng phân quyền gốc của Admin.<br>• Kế toán Tổng hợp (ketoan1): Sử dụng Trang chủ, Thu mua, Kho/Ép, Bán hàng, Thu chi, Công nợ, Tổng hợp Chi phí & Báo cáo, Danh mục; ẩn Vốn Đầu tư và Hệ thống.<br>• Thủ kho & Vận hành (thukho1): Chỉ sử dụng Trang chủ, Thu mua (lập phiếu cân cơm dừa), Kho & Công đoạn Ép/Lọc (ghi nhận mẻ ép) và Danh mục; ẩn toàn bộ phân hệ tài chính, bán hàng, thuế và hệ thống. |

## II. Trung tâm Điều hành (Dashboard)

### 2.1 Tổng quan Điều hành Xưởng (Dashboard)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Xem báo cáo tổng quan điều hành xưởng |
| **Tóm tắt** | Cung cấp bức tranh sức khỏe tài chính và sản xuất theo thời gian thực cho Ban Lãnh đạo: doanh thu bán hàng, chi phí thu mua, sản lượng dầu thô thu hồi, lợi nhuận gộp tạm tính, biến động giá bình quân, biểu đồ doanh thu theo từng ngày và cân đối tồn kho cơm dừa. |
| **Luồng chính** | 1. Người dùng mở màn hình Trang chủ ngay sau khi đăng nhập.<br>2. Hệ thống tự động tổng hợp dữ liệu mới nhất từ toàn bộ chứng từ thu mua, mẻ ép, bán hàng, thu chi và công nợ (mặc định hiển thị kỳ 3 Tháng gần nhất).<br>3. Người dùng có thể đổi nhanh kỳ báo cáo (1 Tháng / 3 Tháng / 6 Tháng / Toàn bộ).<br>4. Hệ thống hiển thị 4 thẻ chỉ số trọng tâm: Tổng Doanh thu Bán hàng (kèm tỷ lệ đã thu/chưa thu), Tổng Chi phí & Mua vào, Sản lượng Dầu thô Thu hồi (Tấn, Lít quy đổi, tỷ lệ % thu hồi) và Lợi nhuận Gộp Tạm tính.<br>5. Phía dưới hiển thị 3 biểu đồ xu hướng theo tháng: Xu hướng Doanh thu – Chi phí & Lãi gộp; Biến động giá bán dầu dừa bình quân; Biến động giá thu mua cơm dừa & giá bán cám dừa.<br>6. Hệ thống hiển thị biểu đồ cột Doanh thu theo từng ngày trong tháng (01 → 31) có bộ chọn Tháng và khung xem nhanh tổng tiền, số hóa đơn từng ngày khi rê chuột.<br>7. Khu vực cuối trang gồm 3 bảng điều hành: Cân đối Vật tư & Sản xuất kỳ, Xếp hạng Thương lái theo tỷ lệ dầu, và Phân tích Tuổi nợ & Top đối tác dư nợ. |
| **Luồng thay thế** | A1 - Kỳ đang chọn chưa phát sinh chứng từ: Hệ thống hiển thị các chỉ số bằng 0 và trạng thái “Chưa có dữ liệu”, không gây lỗi hiển thị.<br>A2 - Người dùng chuyển đổi Tháng trên biểu đồ Doanh thu theo ngày: Biểu đồ tự tính đúng số ngày trong tháng (28/29/30/31 ngày), tự chia lại thang đo (Triệu / Tỷ) và cập nhật tổng doanh thu tháng.<br>A3 - Đường truyền mạng tại xưởng chập chờn khi tải một nhóm số liệu: Các nhóm số liệu còn lại vẫn hiển thị bình thường để người dùng không bị gián đoạn theo dõi. |
| **Điểm mở rộng** | Chuyển nhanh sang từng phân hệ chi tiết; tự động sắp xếp 4 thẻ KPI thành lưới 2×2 gọn gàng khi xem trên điện thoại. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập thành công. |
| **Điều kiện sau khi hoàn thành** | • Chủ xưởng và nhân sự nắm bắt toàn diện tình hình thu mua, ép dầu, bán hàng và công nợ ngay trên 1 màn hình. |
| **Quy tắc nghiệp vụ** | • Quy đổi sản lượng dầu thô sang lít theo tỷ trọng chuẩn của xưởng: Số lít = Số kg dầu thô / 0,915.<br>• Cân đối kho cơm dừa nguyên liệu: Tồn cuối kỳ = Tồn đầu kỳ + Tổng cơm dừa nhập xưởng trong kỳ – Tổng cơm dừa đã đưa vào máy ép.<br>• Doanh thu tổng hợp đầy đủ cả dầu dừa thô, dầu dừa lọc và 3 loại cám dừa thành phẩm. |

![Màn hình Tổng quan Điều hành — 4 chỉ số trọng tâm, Xu hướng Doanh thu & Biến động giá](./screenshots/frs/02-dashboard.png)
*Màn hình Tổng quan Điều hành — 4 chỉ số trọng tâm, Xu hướng Doanh thu & Biến động giá*

![Biểu đồ cột Doanh thu theo ngày và 3 khối phân tích điều hành xưởng](./screenshots/frs/02b-dashboard-daily-rev.png)
*Biểu đồ cột Doanh thu theo ngày và 3 khối phân tích điều hành xưởng*

## III. Vận hành Xưởng & Sản xuất

### 3.1 Hóa đơn Đầu vào & Thu mua Cơm dừa (Mẫu 01/TNDN & HĐ VAT)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Quản lý Hóa đơn Đầu vào & Lập Phiếu cân Thu mua Cơm dừa |
| **Tóm tắt** | Ghi nhận phiếu cân thu mua cơm dừa trực tiếp từ thương lái (làm căn cứ lập Bảng kê nông sản Mẫu 01/TNDN) và hóa đơn VAT đầu vào (điện 3 pha, bảo trì, màng lọc, bao bì); hỗ trợ đọc tự động tệp XML hóa đơn điện tử, tra cứu Mã số thuế doanh nghiệp, in phiếu cân A4 và thanh toán nhanh. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Hóa đơn Vào & Thu mua”.<br>2. Hệ thống hiển thị 4 chỉ số thu mua kỳ (Tổng chi mua vào, Cơm dừa đã nhập, Chi phí vận hành/khác, Công nợ chưa thanh toán) và biểu mẫu lập chứng từ mới.<br>3. Người dùng chọn loại chứng từ: “Phiếu cân thu mua (Bảng kê 01/TNDN)” hoặc “Hóa đơn GTGT Đầu vào (VAT)”. Với hóa đơn điện tử, người dùng có thể tải tệp XML để hệ thống tự điền thông tin hoặc nhập MST rồi bấm Tra cứu MST.<br>4. Với phiếu cân cơm dừa, hệ thống tự điền sẵn Đơn giá cơm dừa và Tiền bốc xếp mặc định theo cấu hình Định mức & Đơn giá (người lập phiếu vẫn sửa tay thoải mái theo giá thực tế của từng chuyến xe).<br>5. Người dùng chọn Thương lái (mối quen hoặc vãng lai), nhập Biển số xe cân (hệ thống tự định dạng chuẩn, ví dụ gõ 59g213776 tự thành 59G2-137.76), Khối lượng cân (kg), Số CCCD/CMND, Địa chỉ người bán (Mẫu 01/TNDN) và Hình thức thanh toán (Tiền mặt / Chuyển khoản / TM-CK).<br>6. Người dùng đính kèm ảnh chụp phiếu cân hoặc tệp PDF hóa đơn (nếu có) và nhấn “Lưu chứng từ”.<br>7. Hệ thống kiểm tra trùng số chứng từ, lưu vào sổ thu mua (có tìm kiếm, bộ lọc và phân trang), cho phép bấm In Phiếu cân / Mẫu 01/TNDN khổ A4 hoặc bấm thanh toán nhanh bằng Tiền mặt / Ngân hàng. |
| **Luồng thay thế** | A1 - Thiếu trường bắt buộc (Số chứng từ, Tên thương lái/NCC, Khối lượng hoặc Số tiền ≤ 0): Hệ thống báo lỗi và không cho phép lưu.<br>A2 - Số hóa đơn hoặc phiếu cân đã tồn tại: Hệ thống hiển thị cảnh báo trùng số chứng từ để ngăn ghi nhận 2 lần.<br>A3 - Hóa đơn VAT đầu vào có tổng giá trị từ 5.000.000 đ trở lên nhưng chọn thanh toán Tiền mặt: Hệ thống cảnh báo rủi ro không được khấu trừ Thuế GTGT theo Luật Thuế GTGT 48/2024/QH15 và khuyến nghị chuyển khoản (Ủy nhiệm chi).<br>A4 - Tra cứu MST không có kết quả hoặc mất mạng: Hệ thống thông báo và cho phép nhập tay thông tin nhà cung cấp.<br>A5 - Mở khung chi tiết để chỉnh sửa hoặc xóa chứng từ: Hệ thống cập nhật lại tổng tiền, công nợ phải trả và danh sách ngay lập tức. |
| **Điểm mở rộng** | Đọc tự động tệp XML Hóa đơn điện tử; Tra cứu MST tự động; In Bảng kê thu mua nông sản Mẫu 01/TNDN khổ A4; Thanh toán nhanh tạo phiếu chi/báo nợ tự động. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc, Kế toán hoặc Thủ kho. |
| **Điều kiện sau khi hoàn thành** | • Chứng từ thu mua được lưu trữ; tồn kho cơm dừa nguyên liệu và công nợ phải trả thương lái/NCC (TK 331) tự động cập nhật.<br>• Khi bấm thanh toán nhanh, phiếu chi tiền mặt hoặc báo nợ ngân hàng tự động được ghi nhận và gạch nợ cho chứng từ gốc. |
| **Quy tắc nghiệp vụ** | • Thu mua cơm dừa trực tiếp từ nông dân/thương lái cá nhân không có hóa đơn GTGT phải ghi nhận đủ Họ tên, CCCD/CMND, Địa chỉ và chữ ký Giám đốc theo Mẫu 01/TNDN (TT 78/2014 & TT 96/2015/TT-BTC).<br>• Hóa đơn VAT đầu vào từ 5.000.000 đ trở lên bắt buộc thanh toán không dùng tiền mặt (chuyển khoản/UNC) mới đủ điều kiện khấu trừ thuế GTGT (Luật Thuế GTGT 48/2024/QH15).<br>• Biển số xe cân tự động chuẩn hóa định dạng Việt Nam ngay khi nhập liệu.<br>• Đơn giá cơm dừa và tiền bốc xếp được điền sẵn theo cấu hình định mức nhưng không khóa cứng, đảm bảo linh hoạt theo biến động thị trường từng ngày. |

![Màn hình Hóa đơn Đầu vào & Biểu mẫu lập Phiếu cân thu mua cơm dừa](./screenshots/frs/03-purchasing-form.png)
*Màn hình Hóa đơn Đầu vào & Biểu mẫu lập Phiếu cân thu mua cơm dừa*

![Danh sách Hóa đơn & Bảng kê thu mua kèm tìm kiếm, phân trang và nút thanh toán nhanh](./screenshots/frs/04-purchasing-list.png)
*Danh sách Hóa đơn & Bảng kê thu mua kèm tìm kiếm, phân trang và nút thanh toán nhanh*

### 3.2 Kho & Công đoạn Ép / Lọc Dầu Dừa

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Ghi nhận Mẻ ép dầu & Đánh giá Chất lượng Thương lái |
| **Tóm tắt** | Ghi nhận từng mẻ ép cơm dừa tại xưởng (kg cơm dừa đưa vào, kg dầu thô thu được, kg cám dừa), tự động tính tỷ lệ thu hồi dầu (%), hao hụt độ ẩm, số lít dầu quy đổi, ước tính chi phí mẻ ép và xếp hạng chất lượng từng thương lái bằng Ma trận Sản lượng × Tỷ lệ dầu. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Kho & Công đoạn Ép/Lọc”.<br>2. Hệ thống hiển thị 4 chỉ số kho & sản xuất: Kho cơm dừa thô, Dầu dừa thô & dầu lọc, Cám dừa thành phẩm và Tỷ lệ thu hồi dầu bình quân kỳ.<br>3. Tại biểu mẫu “Ghi nhận Mẻ Ép mới”, người dùng chọn Ngày ép, Thương lái cung cấp lô cơm dừa, nhập Khối lượng cơm dừa đưa vào ép (kg), Dầu thô thu được (kg) và Cám dừa thành phẩm (kg).<br>4. Hệ thống tự tính ngay Tỷ lệ thu hồi dầu (%), Tỷ lệ hao hụt ẩm (%), Số lít dầu quy đổi (/ 0,915) và tự điền sẵn Ước tính CP Nguyên liệu & Ước tính CP Điện/Lọc theo định mức đã cấu hình (vẫn cho phép sửa tay nếu cần).<br>5. Người dùng nhập Ghi chú mẻ ép (nếu có) và nhấn “Ghi nhận mẻ ép”.<br>6. Hệ thống lưu mẻ ép, tự động cập nhật biểu đồ Ma trận thương lái (so sánh sản lượng giao và tỷ lệ ép ra dầu), bảng xếp hạng thương lái và sổ lịch sử mẻ ép. |
| **Luồng thay thế** | A1 - Khối lượng cơm dừa hoặc dầu thô ≤ 0: Hệ thống báo lỗi “Khối lượng cơm dừa và dầu thô phải lớn hơn 0” và không cho lưu.<br>A2 - Mẻ ép có tỷ lệ thu hồi dầu dưới 20% (dưới định mức chuẩn): Hệ thống tô màu cảnh báo và tự động đưa vào danh sách cảnh báo cho Ban Giám đốc để kiểm tra chất lượng dừa ẩm/ngâm nước hoặc trục vít ép.<br>A3 - Tổng khối lượng dầu + cám lớn hơn khối lượng cơm dừa đầu vào: Tỷ lệ hao hụt tự giữ ở mức 0% để người vận hành rà soát lại số cân. |
| **Điểm mở rộng** | Trực quan hóa Ma trận Thương lái giúp Chủ xưởng nhận diện ngay thương lái giao hàng ổn định hay có dấu hiệu ngâm nước ẩm để điều chỉnh giá thu mua. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc, Kế toán hoặc Thủ kho. |
| **Điều kiện sau khi hoàn thành** | • Mẻ ép được ghi nhận; tồn kho cơm dừa giảm tương ứng, tồn kho dầu dừa và cám dừa tăng tương ứng.<br>• Giá thành từng mẻ tự động đồng bộ sang phân hệ Kế toán. |
| **Quy tắc nghiệp vụ** | • Tỷ lệ thu hồi dầu (%) = (Khối lượng dầu thô thu được / Khối lượng cơm dừa đưa vào ép) × 100.<br>• Mức phân loại chất lượng mẻ ép: Tốt (≥ 21%), Trung bình (20% – dưới 21%), Dưới chuẩn (dưới 20%).<br>• Các ô ước tính chi phí mẻ ép tự tính theo bảng Cấu hình Định mức & Đơn giá nhưng vẫn cho phép chỉnh sửa linh hoạt. |

![Màn hình Kho & Công đoạn Ép/Lọc — Chỉ số tồn kho và Biểu mẫu ghi nhận mẻ ép](./screenshots/frs/05-inventory-form.png)
*Màn hình Kho & Công đoạn Ép/Lọc — Chỉ số tồn kho và Biểu mẫu ghi nhận mẻ ép*

![Ma trận đánh giá chất lượng thương lái và Sổ lịch sử mẻ ép](./screenshots/frs/06-inventory-matrix.png)
*Ma trận đánh giá chất lượng thương lái và Sổ lịch sử mẻ ép*

### 3.3 Hóa đơn Đầu ra & Bán hàng (HĐ GTGT NĐ 70/2025)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Lập Hóa đơn Bán hàng & In Hóa đơn GTGT chuẩn NĐ 70/2025 |
| **Tóm tắt** | Lập hóa đơn xuất bán dầu dừa thô, dầu dừa lọc và 3 loại cám dừa (cám nâu, cám trắng, cám nguyên), tra cứu MST khách hàng tự động, ghi nhận thanh toán nhiều đợt và in bản mẫu Hóa đơn GTGT khổ A4 chuẩn Nghị định 70/2025/NĐ-CP & Thông tư 32/2025/TT-BTC. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Hóa đơn Đầu ra”.<br>2. Hệ thống hiển thị 4 chỉ số bán hàng kỳ (Tổng doanh thu, Đã thu tiền, Còn phải thu, Sản lượng dầu & cám đã bán) và biểu mẫu tạo hóa đơn mới.<br>3. Người dùng chọn sản phẩm (Dầu dừa thô, Dầu dừa lọc, Cám dừa nâu / trắng / nguyên), nhập Số lượng (kg), Đơn giá (đ/kg) và Thuế suất GTGT (0% / 5% / 8% / 10%).<br>4. Người dùng nhập MST khách hàng để tra cứu tự động (hoặc nhập tay Tên đơn vị, Họ tên người mua hàng, Địa chỉ), chọn Hình thức thanh toán và Hạn công nợ (ngày).<br>5. Hệ thống tự động tính Tiền hàng chưa thuế, Tiền thuế GTGT, Tổng tiền thanh toán và tự viết số tiền bằng chữ tiếng Việt (kết thúc bằng “đồng”).<br>6. Người dùng nhấn “Lập hóa đơn bán hàng”; hệ thống lưu chứng từ và cho phép bấm “In HĐ GTGT” (khổ A4) hoặc ghi nhận thanh toán từng phần. |
| **Luồng thay thế** | A1 - Thiếu Tên khách hàng hoặc Số lượng / Đơn giá ≤ 0: Hệ thống báo lỗi và không lưu hóa đơn.<br>A2 - Hóa đơn chưa có mã Cơ quan Thuế (chưa kết nối cổng TVAN): Khi in bản A4, hệ thống bắt buộc hiển thị rõ dòng “BẢN NHÁP NỘI BỘ — CHƯA KẾT NỐI CỔNG THUẾ (TVAN)” và tuyệt đối không hiển thị con dấu chữ ký số giả.<br>A3 - Khách hàng thanh toán nhiều đợt: Người dùng mở hộp thoại ghi nhận từng đợt thanh toán, hệ thống tự cộng dồn số đã thu và chuyển trạng thái tương ứng (Chưa thanh toán → Thanh toán một phần → Đã thanh toán). |
| **Điểm mở rộng** | Tra cứu MST khách hàng tự động; In bản mẫu Hóa đơn GTGT khổ A4 đúng quy chuẩn; Quản lý lịch sử thu tiền nhiều đợt & điều chỉnh hạn công nợ. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán (Thủ kho không được phép truy cập). |
| **Điều kiện sau khi hoàn thành** | • Hóa đơn bán hàng được ghi nhận vào doanh thu, công nợ phải thu khách hàng (TK 131) và bảng kê thuế GTGT đầu ra. |
| **Quy tắc nghiệp vụ** | • Bản in tuân thủ Nghị định 70/2025/NĐ-CP & Thông tư 32/2025/TT-BTC: Ký hiệu chuẩn 1C26TPH, số hóa đơn 8 chữ số (ví dụ 00000125), tách biệt rõ “Họ tên người mua hàng” và “Tên đơn vị”.<br>• Số tiền viết bằng chữ tiếng Việt luôn kết thúc bằng “đồng”.<br>• Không hiển thị chữ ký số hợp lệ giả khi chưa tích hợp nhà cung cấp hóa đơn điện tử (TVAN) chính thức. |

![Màn hình Hóa đơn Đầu ra & Bán hàng chuẩn NĐ 70/2025/NĐ-CP](./screenshots/frs/07-sales.png)
*Màn hình Hóa đơn Đầu ra & Bán hàng chuẩn NĐ 70/2025/NĐ-CP*

## IV. Dòng tiền & Công nợ

### 4.1 Thu chi & Thanh toán (Quỹ Tiền mặt & Ngân hàng)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Quản lý Thu chi Tiền mặt, Ngân hàng & Kiểm soát Thuế |
| **Tóm tắt** | Quản lý tập trung 4 loại chứng từ thu chi: Phiếu thu tiền mặt (PT), Phiếu chi tiền mặt (PC), Báo có ngân hàng (BC) và Báo nợ/Ủy nhiệm chi ngân hàng (BN); hỗ trợ gắn trực tiếp hóa đơn công nợ cần tất toán và tự động cảnh báo điều kiện khấu trừ thuế (ngưỡng 5 triệu đồng). |
| **Luồng chính** | 1. Người dùng mở phân hệ “Thu chi & Thanh toán”.<br>2. Hệ thống hiển thị 4 chỉ số dòng tiền: Số dư Quỹ tiền mặt (TK 1111), Số dư Tiền gửi Ngân hàng (TK 1121), Công nợ chờ thu/chi và Tình trạng tuân thủ Ủy nhiệm chi (HĐ VAT ≥ 5Tr).<br>3. Người dùng chọn loại chứng từ (Báo nợ NH, Phiếu chi TM, Báo có NH, Phiếu thu TM); hệ thống tự đánh số chứng từ, tự gán tài khoản định khoản mặc định và gợi ý danh sách hóa đơn chưa thanh toán.<br>4. Khi chọn một hóa đơn gốc, hệ thống tự điền Đối tượng, MST, Số tiền còn nợ và Diễn giải.<br>5. Người dùng nhấn “Lưu chứng từ”; hệ thống cập nhật tức thời số dư Quỹ/Ngân hàng, giảm trừ công nợ trên hóa đơn gốc và ghi vào sổ chi tiết bên dưới (hỗ trợ tìm kiếm, bộ lọc và phân trang). |
| **Luồng thay thế** | A1 - Số tiền ≤ 0 hoặc thiếu Đối tượng/Nội dung: Hệ thống báo lỗi và không lưu chứng từ.<br>A2 - Dùng Phiếu chi Tiền mặt để trả cho Hóa đơn VAT đầu vào từ 5.000.000 đ trở lên: Hệ thống hiển thị cảnh báo đỏ nguy cơ bị loại khấu trừ Thuế GTGT và khuyến nghị chuyển sang Báo nợ Ngân hàng (UNC).<br>A3 - Nút “Đối chiếu sao kê NH” hiện được tạm khóa ở Giai đoạn 1 và sẽ mở khi triển khai kết nối sao kê ở Giai đoạn 2. |
| **Điểm mở rộng** | Tự động tất toán công nợ hóa đơn gốc ngay khi lập phiếu thu/chi; tự động định khoản Nợ/Có chuẩn Thông tư 133/2016. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Số dư tiền mặt, tiền gửi ngân hàng và trạng thái thanh toán của hóa đơn gốc được đồng bộ tức thời. |
| **Quy tắc nghiệp vụ** | • Hóa đơn VAT đầu vào từ 5.000.000 đ trở lên bắt buộc thanh toán qua ngân hàng (UNC) mới đủ điều kiện khấu trừ thuế GTGT.<br>• Phiếu cân thu mua cơm dừa từ thương lái (Mẫu 01/TNDN) được phép chi tiền mặt trực tiếp tại xưởng hoặc chuyển khoản.<br>• Định khoản tự động chuẩn Thông tư 133/2016: PT (Nợ 1111/Có 131), PC (Nợ 331/Có 1111), BC (Nợ 1121/Có 131), BN (Nợ 331/Có 1121). |

![Màn hình Thu chi & Thanh toán — Quản lý Quỹ tiền mặt, Ngân hàng và sổ dòng tiền](./screenshots/frs/08-cash.png)
*Màn hình Thu chi & Thanh toán — Quản lý Quỹ tiền mặt, Ngân hàng và sổ dòng tiền*

### 4.2 Công nợ Thương lái & Khách hàng (TK 131 & TK 331)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Theo dõi Công nợ Phải thu, Phải trả & Phân tích Tuổi nợ |
| **Tóm tắt** | Tổng hợp toàn bộ công nợ phải thu khách hàng (TK 131) và công nợ phải trả thương lái/nhà cung cấp (TK 331), phân tích tuổi nợ quá hạn theo các mốc ngày và xếp hạng Top đối tác có dư nợ lớn nhất. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Công nợ Thương lái & KH”.<br>2. Hệ thống hiển thị 4 chỉ số công nợ: Tổng Phải thu (TK 131), Phải thu quá hạn, Tổng Phải trả (TK 331) và Phải trả sắp đến hạn.<br>3. Phía trên hiển thị song song 2 biểu đồ: Top 5 đối tác dư nợ lớn nhất và Phân tích Tuổi nợ (Trong hạn, Quá hạn 1–15 ngày, 16–30 ngày, trên 30 ngày).<br>4. Người dùng chuyển đổi giữa danh sách Phải thu (Khách hàng) và Phải trả (Thương lái/NCC), tìm kiếm theo tên/MST hoặc lọc theo trạng thái nợ để theo dõi và nhắc thanh toán. |
| **Luồng thay thế** | A1 - Không có chứng từ quá hạn: Hệ thống hiển thị trạng thái an toàn (0 đ quá hạn).<br>A2 - Không tìm thấy đối tác theo từ khóa: Hiển thị thông báo “Không có dữ liệu phù hợp”. |
| **Điểm mở rộng** | Đối chiếu chi tiết từng chứng từ phát sinh, số tiền đã thu/trả và số dư còn lại. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Kế toán và Chủ xưởng kiểm soát chặt chẽ dòng tiền chưa thu hồi và lịch thanh toán cho thương lái. |
| **Quy tắc nghiệp vụ** | • Số dư công nợ chứng từ = Tổng tiền thanh toán – Tổng số tiền đã thu/chi thực tế.<br>• Chứng từ được tính là Quá hạn khi ngày hiện tại vượt quá hạn thanh toán và còn dư nợ > 0. |

![Màn hình Công nợ Thương lái & Khách hàng kèm biểu đồ Phân tích tuổi nợ](./screenshots/frs/09-receivables.png)
*Màn hình Công nợ Thương lái & Khách hàng kèm biểu đồ Phân tích tuổi nợ*

## V. Kế toán Thuế & Quản trị Vốn

### 5.1 Tổng hợp Chi phí & Tính Giá thành Đơn vị

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Phân tích Cấu thành Giá thành 1 kg Dầu dừa |
| **Tóm tắt** | Tập hợp 100% chi phí thực tế trong kỳ (Nguyên liệu cơm dừa TK 621, Sản xuất chung điện/lọc/nhân công TK 627, Quản lý TK 642) chia cho tổng sản lượng dầu thu hồi để tính chính xác giá vốn 1 kg dầu và so sánh với giá thành mục tiêu. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Tổng hợp Chi phí & Báo cáo” và chọn kỳ báo cáo (1 Tháng / 3 Tháng / 6 Tháng / Toàn bộ).<br>2. Hệ thống hiển thị 4 chỉ số cốt lõi: Giá thành 1 kg dầu thô (kèm quy đổi đ/Lít và mức chênh so với định mức), Tổng CP sản xuất kỳ, Sản lượng dầu thu hồi (kg & Lít) và Tỷ lệ thu hồi dầu (%).<br>3. Tại tab “Giá thành”, hệ thống trình bày bảng chi tiết 3 khoản mục chi phí (621, 627, 642) gồm tổng chi phí thực tế, chi phí tính trên 1 kg dầu, định mức mục tiêu và chênh lệch. |
| **Luồng thay thế** | A1 - Kỳ chọn chưa có mẻ ép (sản lượng dầu = 0): Hệ thống hiển thị giá thành đơn vị bằng 0 đ, không phát sinh lỗi tính toán.<br>A2 - Giá thành thực tế cao hơn giá thành mục tiêu (mặc định 21.500 đ/kg): Hệ thống tô nổi màu cảnh báo đỏ/cam tại cột chênh lệch để Ban Giám đốc rà soát nguyên nhân. |
| **Điểm mở rộng** | Đối chiếu tự động với Giá thành mục tiêu được thiết lập ở mục Hệ thống → Định mức & Đơn giá. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Ban Giám đốc và Kế toán nắm chắc giá vốn thực tế của từng kg dầu dừa trong kỳ để làm cơ sở chào giá bán. |
| **Quy tắc nghiệp vụ** | • Một nguồn dữ liệu duy nhất: toàn bộ chi phí lấy trực tiếp từ sổ chứng từ mua vào, sản lượng lấy trực tiếp từ nhật ký mẻ ép.<br>• Giá thành đơn vị (đ/kg) = (Tổng CP Nguyên liệu + Tổng CP Sản xuất & Quản lý – Giá trị thu hồi cám dừa) / Tổng kg dầu thô thu được. |

![Màn hình Tổng hợp Chi phí & Tính Giá thành Đơn vị (Tab Giá thành)](./screenshots/frs/10-accounting-cost.png)
*Màn hình Tổng hợp Chi phí & Tính Giá thành Đơn vị (Tab Giá thành)*

### 5.2 Chi phí theo Mẻ Ép (Lọc đa tiêu chí & Phân trang)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Tra cứu & Xuất Chi phí Giá thành theo từng Mẻ Ép |
| **Tóm tắt** | Liệt kê chi tiết chi phí nguyên liệu, chi phí ép/lọc, tổng chi phí và giá thành 1 kg dầu của từng mẻ ép; trang bị thanh bộ lọc chuyên biệt (tìm kiếm, lọc thương lái, lọc nhanh tỷ lệ thu hồi tốt/thấp), phân trang và xuất bảng tính Excel (CSV). |
| **Luồng chính** | 1. Tại màn hình “Tổng hợp Chi phí & Báo cáo”, người dùng chọn tab “Theo Mẻ Ép”.<br>2. Người dùng sử dụng thanh bộ lọc: ô tìm kiếm (mã mẻ, ngày ép, thương lái), chọn Thương lái, cụm nút lọc nhanh tỷ lệ thu hồi (“Tất cả”, “≥ 21% Tốt”, “< 20% Thấp”) hoặc bấm “Đặt lại”.<br>3. Hệ thống hiển thị bảng chi tiết từng mẻ ép kèm thanh phân trang bên dưới (mặc định 10 dòng/trang, cho phép chọn 10 / 20 / 50 dòng).<br>4. Người dùng có thể bấm “Xuất DS Mẻ (CSV)” để tải bảng tính mở trực tiếp bằng Excel. |
| **Luồng thay thế** | A1 - Không có mẻ ép khớp điều kiện lọc: Hiển thị thông báo “Không tìm thấy mẻ ép nào khớp bộ lọc” và giữ nút “Đặt lại”.<br>A2 - Thay đổi điều kiện lọc khi đang xem trang 2 trở đi: Hệ thống tự động đưa về trang 1 để người dùng thấy kết quả ngay. |
| **Điểm mở rộng** | Xuất dữ liệu chi phí từng mẻ ra tệp bảng tính mở trực tiếp trên Microsoft Excel không lỗi phông tiếng Việt. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Người dùng rà soát nhanh những mẻ ép có giá thành đội cao hoặc tỷ lệ dầu thấp để xử lý kịp thời. |
| **Quy tắc nghiệp vụ** | • Giá thành/kg tô xanh khi đạt mục tiêu (≤ 21.500 đ/kg) và tô đỏ khi vượt định mức.<br>• Mọi thao tác tìm kiếm/lọc phản hồi tức thời và tự động cập nhật bộ đếm số mẻ hiển thị. |

![Tab Theo Mẻ Ép — Thanh bộ lọc nâng cao, bảng chi phí từng mẻ và phân trang](./screenshots/frs/11-accounting-batches.png)
*Tab Theo Mẻ Ép — Thanh bộ lọc nâng cao, bảng chi phí từng mẻ và phân trang*

### 5.3 Báo cáo Kết quả Kinh doanh (Lãi/Lỗ — P&L Mẫu B 02 – DNN)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Xem & In Báo cáo Kết quả Hoạt động Kinh doanh (P&L) |
| **Tóm tắt** | Tổng hợp doanh thu thuần (tách riêng dầu thô, dầu lọc, cám dừa), giá vốn nguyên liệu, chi phí vận hành xưởng, khấu hao máy móc để xác định Lợi nhuận trước thuế và hỗ trợ in biểu mẫu BCTC doanh nghiệp nhỏ và vừa chuẩn Thông tư 133/2016/TT-BTC (Mẫu số B 02 – DNN). |
| **Luồng chính** | 1. Tại màn hình “Tổng hợp Chi phí & Báo cáo”, người dùng chọn tab “Lãi/Lỗ (P&L)”.<br>2. Hệ thống trình bày bảng Báo cáo Kết quả Kinh doanh theo kỳ: Doanh thu thuần, Giá vốn hàng bán, Lợi nhuận gộp, Chi phí quản lý, Khấu hao tài sản cố định và Lợi nhuận trước thuế kèm biên lãi ròng (%).<br>3. Người dùng nhấn “Xem & In Mẫu B 02 – DNN (A4)” để mở bản in chuẩn Thông tư 133/2016/TT-BTC (khổ A4, chữ Times New Roman, đầy đủ tên công ty, MST và chữ ký 3 cấp).<br>4. Người dùng có thể in trực tiếp hoặc tải file bảng tính về máy. |
| **Luồng thay thế** | A1 - Kỳ báo cáo chưa phát sinh doanh thu: Biên lợi nhuận hiển thị 0,0%, không gây lỗi tính toán.<br>A2 - Lưu ý khi nộp báo cáo cho Cơ quan Thuế: Bản in luôn kèm ghi chú rõ đây là báo cáo quản trị & đối chiếu nội bộ; việc nộp hồ sơ thuế chính thức thực hiện qua phần mềm HTKK / cổng thuedientu.gdt.gov.vn. |
| **Điểm mở rộng** | Tự động lấy tên pháp lý, MST và tên Giám đốc / Kế toán trưởng / Người lập biểu từ Cấu hình Chung đưa lên bản in A4. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Báo cáo Lãi/Lỗ quản trị và biểu mẫu B 02 – DNN sẵn sàng cho Ban Giám đốc xem xét và Kế toán đối chiếu kê khai. |
| **Quy tắc nghiệp vụ** | • Áp dụng chế độ kế toán doanh nghiệp nhỏ và vừa theo Thông tư 133/2016/TT-BTC (Mẫu số B 02 – DNN).<br>• Chi phí khấu hao máy móc trong kỳ tự động cộng dồn từ danh mục tài sản cố định đang sử dụng. |

![Tab Lãi/Lỗ (P&L) — Báo cáo Kết quả Hoạt động Kinh doanh theo kỳ](./screenshots/frs/12-accounting-pnl.png)
*Tab Lãi/Lỗ (P&L) — Báo cáo Kết quả Hoạt động Kinh doanh theo kỳ*

### 5.4 Bảng kê Thuế GTGT Đầu vào – Đầu ra & Đóng gói Báo cáo

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Đối chiếu Thuế GTGT & Xuất Gói Hồ sơ Kế toán |
| **Tóm tắt** | Tổng hợp Thuế GTGT đầu ra, Thuế GTGT đầu vào đủ điều kiện khấu trừ, danh sách hóa đơn từ 5 triệu đồng còn thiếu Ủy nhiệm chi, tính thuế GTGT phải nộp dự kiến và cung cấp khu vực đóng gói xuất toàn bộ báo cáo kỳ. |
| **Luồng chính** | 1. Người dùng chọn tab “Thuế GTGT” để xem tổng hợp Thuế GTGT Đầu ra, Thuế GTGT Đầu vào đủ điều kiện khấu trừ, Thuế GTGT đang treo (thiếu UNC) và số Thuế GTGT dự kiến phải nộp.<br>2. Hệ thống liệt kê chi tiết các hóa đơn đầu vào từ 5.000.000 đ trở lên chưa có chứng từ chuyển khoản để kế toán bổ sung trước hạn kê khai.<br>3. Người dùng chuyển sang tab “Đóng gói” để tải nhanh trọn bộ tệp báo cáo Excel (CSV): Báo cáo P&L + Thuế GTGT, Danh sách Mẻ ép hoặc mở nhanh bản in Mẫu B 02 – DNN. |
| **Luồng thay thế** | A1 - Thuế GTGT đầu vào lớn hơn đầu ra: Hệ thống thể hiện rõ số thuế được khấu trừ chuyển kỳ sau.<br>A2 - Không có hóa đơn thiếu UNC: Hiển thị thông báo xanh xác nhận 100% hóa đơn đầu vào đủ điều kiện khấu trừ. |
| **Điểm mở rộng** | Xuất gói bảng kê chuẩn để kế toán đối chiếu và nhập liệu nhanh vào phần mềm HTKK. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên, Giám đốc hoặc Kế toán. |
| **Điều kiện sau khi hoàn thành** | • Nghĩa vụ thuế GTGT trong kỳ được kiểm soát minh bạch, hạn chế tối đa rủi ro bị loại chi phí/thuế khi thanh tra. |
| **Quy tắc nghiệp vụ** | • Thuế GTGT dự kiến nộp = Thuế GTGT Đầu ra – Thuế GTGT Đầu vào đủ điều kiện khấu trừ.<br>• Kiểm soát chặt ngưỡng thanh toán không dùng tiền mặt 5.000.000 đ theo Luật Thuế GTGT 48/2024/QH15. |

![Tab Thuế GTGT — Tổng hợp Thuế đầu vào, đầu ra và kiểm soát Ủy nhiệm chi](./screenshots/frs/13-accounting-vat.png)
*Tab Thuế GTGT — Tổng hợp Thuế đầu vào, đầu ra và kiểm soát Ủy nhiệm chi*

![Tab Đóng gói — Trung tâm xuất trọn bộ hồ sơ kế toán & thuế](./screenshots/frs/13b-accounting-export.png)
*Tab Đóng gói — Trung tâm xuất trọn bộ hồ sơ kế toán & thuế*

### 5.5 Vốn Đầu tư & Hiệu quả Kinh doanh (Bento ROI & Mô phỏng Live)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Phân tích Hiệu quả Đầu tư, Điểm hòa vốn & Mô phỏng Kịch bản |
| **Tóm tắt** | Màn hình điều hành chiến lược dành riêng cho Chủ xưởng và Cổ đông góp vốn: theo dõi tổng vốn máy móc, vốn thực góp, lãi ròng 3 tháng, thời gian hoàn vốn, biểu đồ Dòng tiền & Lãi T0–T12, phân tích độ nhạy lợi nhuận (±15%), biên an toàn công suất, cơ cấu phân bổ vốn và bảng Mô phỏng Kịch bản trực tiếp. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Vốn Đầu tư & Hiệu quả”, mặc định hiển thị tab “Tổng quan hiệu quả”.<br>2. Cột bên trái hiển thị 4 thẻ chỉ số kèm đường xu hướng thu nhỏ (Vốn đầu tư máy móc, Tổng vốn đã góp, Lãi ròng 3 tháng, Hoàn vốn đầu tư), biểu đồ kết hợp Dòng tiền & Lãi hàng tháng (T0–T12) và 3 thẻ phân tích bên dưới (Độ nhạy Lợi nhuận ±15%, Biên an toàn & Công suất, Phân bổ Vốn đầu tư).<br>3. Cột bên phải là bảng “Mô phỏng Kịch bản (Live)” gồm 3 nút kịch bản nhanh (Thận trọng / Thực tế / Mở rộng) và 4 thanh trượt tương tác: Sản lượng ép (Tấn/tháng), Tỷ lệ thu hồi dầu (%), Giá bán dầu (đ/kg) và Giá cơm dừa + điện/nhân công (đ/kg).<br>4. Khi kéo bất kỳ thanh trượt nào, hệ thống tự tính lại ngay lập tức và cập nhật đồng thời: khối Kết quả Dự kiến (Lãi/Năm, Lãi/Tháng, ROI/Năm, Biên lãi, Hoàn vốn), các cột dự báo T4–T12, đường dòng tiền tích lũy và biểu đồ Độ nhạy ±15%. |
| **Luồng thay thế** | A1 - Kịch bản giả lập cho ra dòng tiền tháng âm (khi giá dầu giảm sâu hoặc giá dừa tăng mạnh): Khối kết quả chuyển cảnh báo màu đỏ “Cảnh báo • Dòng tiền âm”.<br>A2 - Thời gian hoàn vốn dự kiến vượt quá 12 tháng: Nhãn trạng thái đổi sang “Cần tối ưu • Hoàn vốn X Tháng”.<br>A3 - Rê chuột vào từng tháng T0–T12 trên biểu đồ: Hiển thị chi tiết Lãi tháng và Dòng tiền tích lũy tại mốc đó. |
| **Điểm mở rộng** | Nút thao tác nhanh “Ghi nhận góp vốn” và “Thêm tài sản / máy móc” ngay trên đầu màn hình. |
| **Điều kiện tiên quyết** | Chỉ người dùng vai trò Quản trị viên hoặc Giám đốc / Chủ xưởng được phép truy cập (ẩn hoàn toàn với Kế toán và Thủ kho). |
| **Điều kiện sau khi hoàn thành** | • Chủ xưởng và Cổ đông nhìn rõ hiệu quả sinh lời, điểm hòa vốn và biên an toàn tài chính để quyết định mua thêm máy ép hoặc điều chỉnh chính sách giá. |
| **Quy tắc nghiệp vụ** | • Biểu đồ T0–T12 tách bạch 2 vùng: Thực tế (T0–T3) từ dữ liệu vận hành đã phát sinh và Dự báo (T4–T12) biến thiên theo thanh trượt mô phỏng.<br>• Lãi ròng dự kiến tháng = (Doanh thu dầu + Doanh thu cám dừa thu hồi 72%) – Chi phí cơm dừa & vận hành – Khấu hao máy móc hàng tháng.<br>• Tỷ suất sinh lời ROI / Năm (%) = (Lãi ròng dự kiến 12 tháng / Tổng vốn đầu tư máy móc & xưởng) × 100. |

![Màn hình Vốn Đầu tư & Hiệu quả — Bố cục Bento tổng quan & Mô phỏng Kịch bản Live](./screenshots/frs/14-capital-bento.png)
*Màn hình Vốn Đầu tư & Hiệu quả — Bố cục Bento tổng quan & Mô phỏng Kịch bản Live*

### 5.6 Quản lý Máy móc & Khấu hao, Cổ đông & Lịch sử Góp vốn

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Quản lý Tài sản Cố định, Khấu hao & Cơ cấu Cổ đông |
| **Tóm tắt** | Quản lý chi tiết các cụm máy ép, hệ thống lọc, bồn chứa inox, nhà xưởng, trạm cân xe tải cùng mức khấu hao hàng tháng, khấu hao lũy kế và giá trị còn lại; đồng thời theo dõi tỷ lệ cổ phần, tiến độ góp vốn và lịch sử từng đợt rót vốn. |
| **Luồng chính** | 1. Tại phân hệ “Vốn Đầu tư & Hiệu quả”, người dùng chọn tab “Máy móc & Khấu hao” để xem toàn bộ danh mục tài sản cố định kèm dòng Tổng cộng ở đáy bảng.<br>2. Người dùng có thể nhấn “Thêm tài sản / máy móc” để khai báo cụm máy mới, hoặc bấm “Sửa” ngay trên từng dòng bảng để điều chỉnh nguyên giá / thời gian khấu hao; hệ thống tự tính lại khấu hao/tháng.<br>3. Người dùng chuyển sang tab “Cổ đông” để xem danh sách cổ đông, tỷ lệ sở hữu (%), vốn cam kết, vốn thực góp và vốn còn lại.<br>4. Người dùng chuyển sang tab “Lịch sử góp vốn” để xem các đợt giải ngân hoặc nhấn “Ghi nhận góp vốn” để bổ sung giao dịch mới. |
| **Luồng thay thế** | A1 - Nguyên giá ≤ 0 hoặc thời gian khấu hao ≤ 0: Hệ thống báo lỗi và yêu cầu nhập lại giá trị dương hợp lệ.<br>A2 - Bấm “Hủy” khi đang chỉnh sửa trực tiếp trên dòng: Hệ thống khôi phục nguyên trạng số liệu cũ. |
| **Điểm mở rộng** | Tổng khấu hao tháng tự động đồng bộ sang Báo cáo Lãi/Lỗ (P&L) và Mô phỏng Hoàn vốn. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị viên hoặc Giám đốc / Chủ xưởng. |
| **Điều kiện sau khi hoàn thành** | • Hồ sơ tài sản cố định, khấu hao hàng tháng và lịch sử góp vốn cổ đông được quản lý minh bạch, chính xác. |
| **Quy tắc nghiệp vụ** | • Khấu hao đường thẳng hàng tháng = Nguyên giá tài sản / Thời gian sử dụng hữu ích (tháng).<br>• Giá trị còn lại của tài sản = Nguyên giá – Khấu hao lũy kế (tối thiểu bằng 0 đ).<br>• Tất cả các cột tiền tệ đều được căn thẳng hàng bên phải để dễ cộng dồn đối chiếu. |

![Tab Máy móc & Khấu hao — Danh mục tài sản cố định và tổng khấu hao tháng](./screenshots/frs/15-capital-assets.png)
*Tab Máy móc & Khấu hao — Danh mục tài sản cố định và tổng khấu hao tháng*

![Tab Cổ đông — Cơ cấu sở hữu và tiến độ góp vốn](./screenshots/frs/16-capital-shareholders.png)
*Tab Cổ đông — Cơ cấu sở hữu và tiến độ góp vốn*

## VI. Hệ thống & Danh mục

### 6.1 Danh mục Thương lái, Nhà cung cấp & Khách hàng

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Quản lý Danh mục Đối tác (Thương lái & NCC Dịch vụ) |
| **Tóm tắt** | Quản lý tập trung hồ sơ các thương lái giao cơm dừa (mối quen và vãng lai) cùng nhà cung cấp dịch vụ VAT; hỗ trợ tìm kiếm, phân nhóm, thêm mới, chỉnh sửa và xóa đối tác trực tiếp trên cả máy tính lẫn điện thoại. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Danh mục”.<br>2. Hệ thống hiển thị tổng số đối tác và danh sách chi tiết Thương lái cơm dừa & Nhà cung cấp dịch vụ kèm ô tìm kiếm, bộ lọc phân loại.<br>3. Người dùng bấm “Thêm đối tác” hoặc bấm “Sửa” trên một dòng để cập nhật: Nhóm đối tác (Thương lái cơm dừa / NCC Dịch vụ VAT), Tên đối tác (*), Số điện thoại, Mã số thuế, Biển số xe quen thuộc và Địa bàn / Địa chỉ vựa.<br>4. Người dùng nhấn “Lưu thông tin”; hệ thống lưu xuống dữ liệu chung và cập nhật danh sách ngay lập tức. |
| **Luồng thay thế** | A1 - Chưa nhập Tên đối tác khi bấm Lưu: Hệ thống đánh dấu trường bắt buộc và không lưu.<br>A2 - Người dùng bấm “Xóa” đối tác: Hệ thống hiển thị hộp thoại xác nhận trước khi xóa để tránh xóa nhầm.<br>A3 - Mất kết nối mạng khi lưu trên điện thoại: Hệ thống báo lỗi rõ ràng và giữ nguyên dữ liệu người dùng vừa nhập trong biểu mẫu. |
| **Điểm mở rộng** | Danh sách thương lái tự động hiển thị gợi ý tại màn hình Lập phiếu cân thu mua và Ghi nhận mẻ ép. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập hệ thống (tất cả 4 vai trò đều xem được danh mục; Quản trị viên/Giám đốc/Kế toán có quyền thêm/sửa). |
| **Điều kiện sau khi hoàn thành** | • Dữ liệu đối tác được lưu trữ tập trung, đồng nhất trên toàn hệ thống. |
| **Quy tắc nghiệp vụ** | • Tên đối tác là thông tin bắt buộc; biển số xe được tự động định dạng chuẩn khi lưu.<br>• Tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân: khi đưa vào vận hành chính thức, toàn bộ thông tin cá nhân thật (CCCD, SĐT, địa chỉ thương lái) chỉ được lưu tại máy nội bộ hoặc máy chủ đặt tại Việt Nam. |

![Màn hình Danh mục Thương lái & Nhà cung cấp](./screenshots/frs/17-master-data.png)
*Màn hình Danh mục Thương lái & Nhà cung cấp*

### 6.2 Cấu hình Chung Doanh nghiệp & Nhân sự Ký chứng từ

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Cấu hình Thông tin Pháp lý Doanh nghiệp & Chữ ký |
| **Tóm tắt** | Thiết lập thông tin pháp lý doanh nghiệp, địa chỉ xưởng, tài khoản ngân hàng (chọn từ danh sách 20 ngân hàng Việt Nam), ký hiệu hóa đơn mặc định và tên nhân sự ký trên các chứng từ, bảng kê và báo cáo tài chính. |
| **Luồng chính** | 1. Người dùng mở phân hệ “Hệ thống” → tab “Cấu hình Chung”.<br>2. Người dùng cập nhật Thông tin pháp lý (Tên công ty, Tên thương hiệu ngắn, Mã số thuế, Địa chỉ trụ sở, Địa chỉ xưởng thu mua, Số điện thoại, Ký hiệu hóa đơn mặc định, Số tài khoản và Ngân hàng).<br>3. Người dùng cập nhật Cơ cấu nhân sự ký chứng từ & BCTC: Giám đốc/Đại diện pháp luật, Chức danh, Kế toán trưởng, Người lập biểu, Phụ trách thu mua và thông tin đơn vị dịch vụ kế toán (nếu thuê ngoài).<br>4. Người dùng nhấn “Lưu cấu hình doanh nghiệp”; hệ thống lưu thành công và tự động cập nhật lên toàn bộ bản in A4. |
| **Luồng thay thế** | A1 - Tài khoản không phải Quản trị viên hoặc Giám đốc cố thao tác lưu: Hệ thống từ chối do không đủ thẩm quyền.<br>A2 - Người dùng bấm “Khôi phục mặc định”: Biểu mẫu điền lại bộ thông tin chuẩn ban đầu để rà soát trước khi lưu.<br>A3 - Không có kết nối internet khi tải danh sách ngân hàng: Hệ thống tự sử dụng danh sách 20 ngân hàng nội địa lưu sẵn. |
| **Điểm mở rộng** | Tự động điền thông tin pháp lý và họ tên người ký vào mọi bản in Hóa đơn GTGT, Mẫu 01/TNDN và BCTC Mẫu B 02 – DNN. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị Hệ thống hoặc Giám đốc. |
| **Điều kiện sau khi hoàn thành** | • Thông tin doanh nghiệp và chữ ký được đồng bộ tức thời cho toàn bộ chứng từ in ra sau thời điểm lưu. |
| **Quy tắc nghiệp vụ** | • Tên pháp lý doanh nghiệp và Mã số thuế là hai trường thông tin bắt buộc.<br>• Chỉ Quản trị viên và Giám đốc có quyền thay đổi cấu hình doanh nghiệp. |

![Hệ thống — Tab Cấu hình Chung Doanh nghiệp & Nhân sự Ký chứng từ](./screenshots/frs/18-system-settings.png)
*Hệ thống — Tab Cấu hình Chung Doanh nghiệp & Nhân sự Ký chứng từ*

### 6.3 Định mức & Đơn giá (Cấu hình Tự điền Thu mua & Mẻ ép)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Cấu hình Định mức Chi phí, Giá thành & Đơn giá Tự điền |
| **Tóm tắt** | Khu vực cấu hình riêng toàn bộ đơn giá mặc định (đơn giá cơm dừa, tiền bốc xếp, chi phí điện/lọc, chi phí quản lý, giá thu hồi cám) và các định mức kỹ thuật/thuế (giá thành mục tiêu, tỷ trọng dầu, tỷ lệ thu hồi chuẩn, thuế TNDN, ngưỡng UNC 5 triệu) để tự điền sẵn giúp thao tác nhanh hơn. |
| **Luồng chính** | 1. Tại phân hệ “Hệ thống”, người dùng chọn tab “Định mức & Đơn giá”.<br>2. Người dùng thiết lập Nhóm 1 (Tự điền Thu mua Cơm dừa): Đơn giá cơm dừa mặc định (đ/kg) và Tiền bốc xếp / phụ phí mặc định (VNĐ/chuyến).<br>3. Người dùng thiết lập Nhóm 2 (Chi phí Sản xuất & Thu hồi cho Mẻ ép): CP Điện 3 pha, nhân công & lọc (đ/kg dầu thô), CP Quản lý chung (đ/kg dầu thô) và Giá trị thu hồi Cám dừa (đ/kg cám).<br>4. Người dùng thiết lập Nhóm 3 (Định mức Giá thành, Sản xuất & Thuế): Giá thành mục tiêu (21.500 đ/kg), Tỷ trọng dầu chuẩn (0,915 kg/Lít), Tỷ lệ thu hồi tối thiểu/tối đa (20%–23%), Thuế suất TNDN (20%) và Ngưỡng bắt buộc CK/UNC (5.000.000 đ).<br>5. Người dùng nhấn “Lưu định mức & đơn giá”; các giá trị mới lập tức được áp dụng tự điền sang màn hình Thu mua và Mẻ ép. |
| **Luồng thay thế** | A1 - Giá thực tế tại xưởng thay đổi trong ngày: Các ô tự điền ở màn hình Thu mua và Mẻ ép KHÔNG bị khóa cứng — người lập phiếu vẫn sửa tay trực tiếp cho từng chuyến xe mà không ảnh hưởng đến bảng định mức chung.<br>A2 - Tài khoản Kế toán hoặc Thủ kho: Không được phép chỉnh sửa bảng định mức. |
| **Điểm mở rộng** | Tự động điền sẵn đơn giá giúp giảm thao tác nhập lặp lại hàng ngày cho Thủ kho và Kế toán. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị Hệ thống hoặc Giám đốc. |
| **Điều kiện sau khi hoàn thành** | • Toàn bộ phiếu cân thu mua và mẻ ép tạo mới tự động nhận định mức và đơn giá cập nhật nhất. |
| **Quy tắc nghiệp vụ** | • Định mức đơn giá đóng vai trò tự điền gợi ý, luôn cho phép điều chỉnh linh hoạt theo từng giao dịch thực tế.<br>• Ngưỡng bắt buộc chuyển khoản/UNC mặc định 5.000.000 đ tuân thủ Luật Thuế GTGT 48/2024/QH15. |

![Hệ thống — Tab Định mức & Đơn giá (Cấu hình Tự điền Thu mua & Mẻ ép)](./screenshots/frs/19-system-norms.png)
*Hệ thống — Tab Định mức & Đơn giá (Cấu hình Tự điền Thu mua & Mẻ ép)*

### 6.4 Bảo mật & Phân quyền chi tiết (Ma trận 4 vai trò × 5 quyền)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Quản lý Ma trận Phân quyền Chi tiết & Bảo mật Tài khoản |
| **Tóm tắt** | Cho phép Quản trị viên cao nhất (Admin) xem và điều chỉnh quyền chi tiết cho toàn bộ 4 nhóm người dùng thông qua giao diện 2 cột trực quan (danh sách 4 vai trò bên trái, bảng tích chọn 5 hành động Xem / Thêm / Sửa / Xóa / Duyệt cho từng chức năng bên phải). |
| **Luồng chính** | 1. Người dùng mở phân hệ “Hệ thống” → tab “Bảo mật & Phân quyền”.<br>2. Nếu đăng nhập bằng tài khoản Quản trị Hệ thống (admin1), hệ thống hiển thị bảng phân quyền 2 cột với 4 nhóm vai trò bên trái.<br>3. Quản trị viên chọn một nhóm vai trò cần xem hoặc điều chỉnh (Quản trị Hệ thống / Giám đốc / Kế toán Tổng hợp / Thủ kho & Vận hành).<br>4. Bên phải hiển thị đầy đủ danh sách chức năng phân theo 4 nhóm nghiệp vụ cùng 5 cột ô tích chọn: Xem, Thêm, Sửa, Xóa, Duyệt.<br>5. Quản trị viên tích chọn hoặc bỏ chọn quyền từng dòng rồi nhấn “Lưu phân quyền”; hệ thống lưu cấu hình và hiển thị thông báo thành công. |
| **Luồng thay thế** | A1 - Tài khoản Giám đốc mở tab Bảo mật & Phân quyền: Chỉ hiển thị phần cài đặt bảo mật tài khoản cá nhân (2FA) và ẩn bảng chỉnh sửa phân quyền gốc của toàn công ty.<br>A2 - Quản trị viên cố bỏ toàn bộ quyền quản trị của chính nhóm Admin: Hệ thống tự khóa bảo vệ để tránh tình trạng mất quyền truy cập quản trị. |
| **Điểm mở rộng** | Kích hoạt xác thực 2 lớp (2FA) bằng ứng dụng bảo mật trên điện thoại. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị Hệ thống (admin1) để quản trị ma trận phân quyền. |
| **Điều kiện sau khi hoàn thành** | • Cấu hình phân quyền mới được lưu bền vững vào hệ thống. |
| **Quy tắc nghiệp vụ** | • Chỉ duy nhất Quản trị Hệ thống (Admin) có quyền xem và sửa bảng phân quyền của tất cả vai trò.<br>• Mọi yêu cầu truy cập hoặc sửa đổi bảng phân quyền từ tài khoản không phải Admin đều bị từ chối ở tầng máy chủ. |

![Hệ thống — Tab Bảo mật & Phân quyền (Giao diện 2 cột, ma trận 5 quyền Xem/Thêm/Sửa/Xóa/Duyệt)](./screenshots/frs/20-system-rbac.png)
*Hệ thống — Tab Bảo mật & Phân quyền (Giao diện 2 cột, ma trận 5 quyền Xem/Thêm/Sửa/Xóa/Duyệt)*

### 6.5 Tự động hóa, Cảnh báo Vận hành & Chốt sổ Tháng

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Giám sát Cảnh báo Tự động & Chốt sổ Bảng kê 01/TNDN Hàng tháng |
| **Tóm tắt** | Tự động rà soát dữ liệu để cảnh báo công nợ quá hạn, hóa đơn VAT từ 5 triệu còn thiếu Ủy nhiệm chi và các mẻ ép tụt tỷ lệ thu hồi dầu (< 20%); tạo sẵn bản tin tóm tắt gửi Zalo cho Giám đốc và cung cấp bộ công cụ Chốt sổ Tháng (in/tải Bảng kê 01/TNDN gộp cả tháng). |
| **Luồng chính** | 1. Người dùng mở phân hệ “Hệ thống” → tab “Tự động hóa & Chốt sổ”.<br>2. Hệ thống tự động quét toàn bộ chứng từ và mẻ ép, hiển thị 3 thẻ cảnh báo trọng tâm (Công nợ quá hạn, HĐ VAT ≥ 5Tr thiếu UNC, Mẻ ép dưới chuẩn 20%), khung bản tin tóm tắt sẵn sàng sao chép gửi Zalo và bảng chi tiết các mẻ ép tụt dầu.<br>3. Tại khu vực Chốt sổ Tháng, người dùng chọn Tháng cần chốt sổ; hệ thống tổng hợp 4 chỉ số của tháng đó (Số phiếu cân 01/TNDN, Tổng tiền mua không HĐ, Doanh thu tháng & tỷ lệ dầu, Thuế GTGT dự kiến nộp).<br>4. Người dùng có thể chọn: (1) Xem & In Bảng kê 01/TNDN gộp tháng khổ A4, (2) Tải Bảng kê 01/TNDN ra Excel (CSV), (3) Tạo bản sao lưu Chốt sổ Tháng, hoặc (4) Mở nhanh BCTC Mẫu B 02 – DNN. |
| **Luồng thay thế** | A1 - Không có mẻ ép dưới chuẩn 20%: Hệ thống báo trạng thái tốt “Toàn bộ mẻ ép đạt định mức chuẩn”.<br>A2 - Tháng được chọn không có phiếu cân 01/TNDN: Nút In và Tải bảng kê 01/TNDN được tạm vô hiệu hóa để tránh xuất bảng trống. |
| **Điểm mở rộng** | Sao chép nhanh bản tin điều hành buổi sáng gửi nhóm Zalo ban lãnh đạo; in gộp toàn bộ phiếu cân nông sản cả tháng chỉ bằng 1 lần bấm. |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị Hệ thống hoặc Giám đốc. |
| **Điều kiện sau khi hoàn thành** | • Ban Giám đốc phát hiện sớm thất thoát dầu, công nợ chậm thu và hoàn thiện nhanh bộ hồ sơ chốt sổ cuối tháng. |
| **Quy tắc nghiệp vụ** | • Ngưỡng cảnh báo mẻ ép tụt dầu lấy đồng bộ theo cấu hình Thu hồi dầu tối thiểu (mặc định 20%).<br>• Bảng kê 01/TNDN gộp tháng tự động tập hợp toàn bộ phiếu cân cơm dừa phát sinh trong tháng đã chọn. |

![Hệ thống — Tab Tự động hóa, Cảnh báo Vận hành & Chốt sổ Tháng](./screenshots/frs/21-system-automation.png)
*Hệ thống — Tab Tự động hóa, Cảnh báo Vận hành & Chốt sổ Tháng*

### 6.6 Nhật ký Hệ thống (Audit Log), Sao lưu, Khôi phục & Reset Go-Live

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Giám sát Nhật ký Kiểm toán, Sao lưu – Khôi phục & Chuyển đổi Vận hành thật |
| **Tóm tắt** | Ghi nhận lịch sử mọi thao tác tạo/sửa/xóa chứng từ; cho phép sao lưu thủ công và đặt lịch sao lưu tự động toàn bộ dữ liệu kèm mã kiểm tra toàn vẹn, khôi phục từ tệp sao lưu và chuyển đổi nhanh giữa chế độ Dữ liệu mẫu (Demo) và Dữ liệu Vận hành thật (Go-Live). |
| **Luồng chính** | 1. Tại tab “Nhật ký Hệ thống (Audit Log)”, người dùng lọc lịch sử thao tác theo từ khóa, loại hành động, phân hệ, người thực hiện hoặc khoảng ngày để đối chiếu dữ liệu trước và sau khi chỉnh sửa.<br>2. Tại tab “Sao lưu & Khôi phục (Backup)”, người dùng có thể ghi chú và bấm “Sao lưu ngay” để tạo bản sao lưu toàn bộ dữ liệu xưởng kèm mã kiểm tra toàn vẹn, hoặc bật lịch sao lưu tự động hàng ngày và chọn số bản giữ lại.<br>3. Khi cần khôi phục từ tệp sao lưu đã tải về máy tính, người dùng chọn tệp và nhập cụm từ xác nhận an toàn.<br>4. Khi chuẩn bị bàn giao đưa xưởng vào vận hành chính thức, Quản trị viên/Giám đốc bấm “Reset để Vận hành thật” (xóa sạch toàn bộ chứng từ/mẻ ép/công nợ mẫu nhưng giữ nguyên tài khoản và cấu hình công ty); khi cần đào tạo nhân sự mới, có thể bấm “Nạp lại Dữ liệu mẫu”. |
| **Luồng thay thế** | A1 - Tài khoản không phải Quản trị viên hoặc Giám đốc: Không được phép truy cập hoặc thực hiện lệnh Reset / Nạp dữ liệu mẫu.<br>A2 - Người dùng bấm Hủy tại hộp thoại xác nhận: Toàn bộ dữ liệu hiện hành được giữ nguyên tuyệt đối.<br>A3 - Bấm “Nạp lại Dữ liệu mẫu” khi hệ thống đã có sẵn chứng từ: Hệ thống thông báo đã có dữ liệu và không ghi đè làm trùng lặp. |
| **Điểm mở rộng** | Sao lưu tự động định kỳ; Chuyển đổi linh hoạt giữa môi trường trình diễn (Demo) và vận hành thật (Go-Live). |
| **Điều kiện tiên quyết** | Người dùng đăng nhập với vai trò Quản trị Hệ thống hoặc Giám đốc. |
| **Điều kiện sau khi hoàn thành** | • Dữ liệu kế toán của xưởng luôn được bảo vệ có bản dự phòng; quá trình chuyển giao từ thử nghiệm sang chạy thật diễn ra nhanh chóng, an toàn. |
| **Quy tắc nghiệp vụ** | • Lệnh Reset Vận hành thật luôn giữ nguyên tài khoản đăng nhập, bảng phân quyền và cấu hình pháp lý công ty.<br>• Khi vận hành chính thức, hệ thống khuyến nghị triển khai trên máy tính nội bộ tại xưởng (chạy ổn định kể cả khi mất mạng) hoặc máy chủ đặt tại Việt Nam, kết hợp sao lưu định kỳ ra ổ cứng ngoài / bộ nhớ đám mây riêng. |

![Hệ thống — Tab Sao lưu, Khôi phục & Chuyển đổi Dữ liệu Vận hành thật / Mẫu](./screenshots/frs/22-system-backup.png)
*Hệ thống — Tab Sao lưu, Khôi phục & Chuyển đổi Dữ liệu Vận hành thật / Mẫu*

### 6.7 Quản lý Tệp đính kèm Chứng từ (Ảnh phiếu cân, PDF, XML)

| Mục | Mô tả |
|---|---|
| **Tên Use Case** | Tải lên, Xem trước & Quản lý Tệp đính kèm Chứng từ |
| **Tóm tắt** | Cho phép đính kèm ảnh chụp phiếu cân xe tải, hóa đơn giấy, tệp PDF hoặc tệp hóa đơn điện tử XML trực tiếp vào từng chứng từ thu mua; hỗ trợ kéo-thả tệp, chụp trực tiếp trên điện thoại, kiểm tra định dạng/dung lượng, xem trước và tải về. |
| **Luồng chính** | 1. Tại màn hình Hóa đơn Vào & Thu mua (khi tạo chứng từ mới hoặc mở chi tiết chứng từ đã lưu), người dùng truy cập mục “Tệp đính kèm chứng từ”.<br>2. Người dùng chọn tệp từ máy tính, kéo-thả tệp hoặc chụp ảnh phiếu cân trực tiếp bằng camera điện thoại.<br>3. Hệ thống kiểm tra định dạng và dung lượng tệp; nếu là tệp hóa đơn điện tử XML chuẩn Việt Nam, hệ thống tự động đọc và điền sẵn thông tin nhà cung cấp, MST, số hóa đơn và giá trị tiền hàng.<br>4. Sau khi lưu chứng từ, tệp đính kèm được gắn chặt với chứng từ tương ứng để bất kỳ ai có quyền đều có thể bấm xem trước hoặc tải xuống khi cần đối chiếu thanh tra thuế. |
| **Luồng thay thế** | A1 - Định dạng tệp không thuộc danh sách hỗ trợ: Hệ thống từ chối và thông báo rõ các định dạng hợp lệ (.jpg, .jpeg, .png, .webp, .pdf, .xml).<br>A2 - Dung lượng tệp vượt mức cho phép: Hệ thống báo lỗi và không tải tệp lên.<br>A3 - Tệp XML bị hỏng hoặc sai cấu trúc: Hệ thống thông báo không đọc được tự động nhưng vẫn cho phép người dùng nhập tay bình thường.<br>A4 - Mất mạng khi đang tải tệp: Hệ thống báo lỗi tải tệp và cho phép thử lại mà không làm mất thông tin đã điền trên chứng từ. |
| **Điểm mở rộng** | Tự động đọc dữ liệu từ tệp XML Hóa đơn điện tử Việt Nam; Xem trước ảnh phiếu cân trực tiếp trên màn hình. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và có quyền lập hoặc xem chi tiết chứng từ thu mua. |
| **Điều kiện sau khi hoàn thành** | • Ảnh phiếu cân và chứng từ gốc được lưu trữ số hóa kèm theo từng giao dịch, sẵn sàng tra cứu lâu dài. |
| **Quy tắc nghiệp vụ** | • Định dạng cho phép: Hình ảnh (.jpg, .jpeg, .png, .webp), Tài liệu (.pdf) và Hóa đơn điện tử (.xml).<br>• Dung lượng khuyến nghị mỗi tệp không vượt quá 10 MB – 20 MB.<br>• Quyền xem và tải tệp đính kèm tuân thủ đúng phạm vi phân quyền của từng vai trò. |

## VII. Ma trận Phân quyền Vai trò Tổng hợp (RBAC)

*Ký hiệu 5 cột quyền theo thứ tự: **Xem • Thêm • Sửa • Xóa • Duyệt** (`✓`: Có quyền, `—`: Không cấp quyền)*

| Nhóm | Chức năng | Admin (`admin1`) | Giám đốc (`giamdoc1`) | Kế toán (`ketoan1`) | Thủ kho (`thukho1`) |
|---|---|---:|---:|---:|---:|
| Hệ thống | Quản lý tài khoản & Phân quyền | `✓ ✓ ✓ ✓ ✓` | `— — — — —` | `— — — — —` | `— — — — —` |
| Hệ thống | Nhật ký hệ thống (Audit Log) | `✓ — — — —` | `✓ — — — —` | `— — — — —` | `— — — — —` |
| Hệ thống | Cấu hình doanh nghiệp & Định mức | `✓ ✓ ✓ — ✓` | `✓ — ✓ — ✓` | `— — — — —` | `— — — — —` |
| Hệ thống | Cấu hình ngân hàng & Thuế VAT | `✓ ✓ ✓ — ✓` | `✓ — — — —` | `— — — — —` | `— — — — —` |
| Hệ thống | Sao lưu, Khôi phục & Reset Go-Live | `✓ ✓ — — ✓` | `✓ ✓ — — ✓` | `— — — — —` | `— — — — —` |
| Vận hành Xưởng | Phiếu cân cơm dừa (Mẫu 01/TNDN) | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ ✓ ✓ — ✓` | `✓ ✓ ✓ — —` |
| Vận hành Xưởng | Hóa đơn VAT đầu vào & Đọc XML | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ ✓ ✓ — ✓` | `✓ ✓ — — —` |
| Vận hành Xưởng | Ghi nhận Mẻ Ép / Lọc dầu | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ — — — —` | `✓ ✓ ✓ — —` |
| Vận hành Xưởng | Đánh giá & Xếp hạng thương lái | `✓ — — — —` | `✓ — — — —` | `✓ — — — —` | `✓ — — — —` |
| Vận hành Xưởng | Danh mục thương lái & đối tác | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ ✓ ✓ — —` | `✓ ✓ — — —` |
| Bán hàng & Quỹ | Hóa đơn GTGT đầu ra (NĐ 70/2025) | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ ✓ ✓ — ✓` | `— — — — —` |
| Bán hàng & Quỹ | Phiếu thu / chi & Báo nợ NH (UNC) | `✓ ✓ ✓ ✓ ✓` | `✓ — — — ✓` | `✓ ✓ ✓ — ✓` | `— — — — —` |
| Bán hàng & Quỹ | Quản lý công nợ & Tuổi nợ (131/331) | `✓ — — — ✓` | `✓ — — — ✓` | `✓ ✓ — — —` | `— — — — —` |
| Kế toán & Vốn | Tính giá thành 1 kg dầu & Theo mẻ | `✓ — — — ✓` | `✓ — — — ✓` | `✓ — — — —` | `— — — — —` |
| Kế toán & Vốn | BCTC P&L (Mẫu B 02 – DNN) & Thuế | `✓ — — — ✓` | `✓ — — — ✓` | `✓ ✓ — — —` | `— — — — —` |
| Kế toán & Vốn | Vốn đầu tư, Bento ROI & Mô phỏng | `✓ ✓ ✓ ✓ ✓` | `✓ ✓ ✓ — ✓` | `— — — — —` | `— — — — —` |
| Kế toán & Vốn | Máy móc, Khấu hao & Cổ đông | `✓ ✓ ✓ ✓ ✓` | `✓ ✓ ✓ — ✓` | `— — — — —` | `— — — — —` |
