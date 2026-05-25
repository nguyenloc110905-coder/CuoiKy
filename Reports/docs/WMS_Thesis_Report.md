# BÁO CÁO PHÂN TÍCH THIẾT KẾ HỆ THỐNG
**ĐỀ TÀI: XÂY DỰNG HỆ THỐNG QUẢN LÝ KHO (WAREHOUSE MANAGEMENT SYSTEM - WMS)**

---

## LỜI CẢM ƠN
Chúng em xin gửi lời cảm ơn chân thành và sâu sắc nhất đến Quý Thầy/Cô Bộ môn Công nghệ Phần mềm đã tận tình giảng dạy, truyền đạt những kiến thức quý báu trong suốt quá trình học tập. Nhờ sự hướng dẫn sát sao của Thầy/Cô, chúng em đã có đủ nền tảng để hoàn thành đồ án "Xây dựng Hệ thống Quản lý Kho (WMS)" này. Mặc dù đã cố gắng hết sức, đồ án chắc chắn không tránh khỏi những thiếu sót, chúng em rất mong nhận được sự góp ý của Hội đồng để hoàn thiện hơn.

## NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN
.......................................................................................................................................
.......................................................................................................................................
.......................................................................................................................................

---

## MỤC LỤC
1. [Chương 1: Tổng quan đề tài](#chuong-1)
2. [Chương 2: Cơ sở lý thuyết](#chuong-2)
3. [Chương 3: Phân tích hệ thống](#chuong-3)
4. [Chương 4: Thiết kế hệ thống](#chuong-4)
5. [Chương 5: Giao diện và Đánh giá](#chuong-5)
6. [Kết luận và Hướng phát triển](#ket-luan)

---

<a name="chuong-1"></a>
## CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

### 1.1 Lý do chọn đề tài
Trong kỷ nguyên số hóa hiện nay, chuỗi cung ứng (Supply Chain) đóng vai trò huyết mạch của nền kinh tế. Tuy nhiên, nhiều doanh nghiệp vừa và nhỏ vẫn đang mắc kẹt trong quy trình quản lý kho bãi thủ công, phụ thuộc vào Excel hoặc sổ sách giấy tờ. Sự chậm trễ trong cập nhật dữ liệu, mất kiểm soát tồn kho (Inventory tracking), và thiếu cơ chế truy vết luồng hàng hóa dẫn đến thất thoát hàng tỷ đồng mỗi năm. Đặc biệt, việc sắp xếp hàng hóa không có tính toán (Put-away) khiến không gian lưu trữ bị lãng phí, và việc xuất kho không tuân thủ nguyên tắc nhập trước xuất trước (FIFO/FEFO) gây ra tình trạng hàng hóa cận date, hư hỏng. Từ thực tiễn đó, chúng em quyết định xây dựng Hệ thống Quản lý Kho (WMS) nhằm giải quyết triệt để bài toán tự động hóa luồng logistics.

### 1.2 Mục tiêu nghiên cứu
- **Tự động hóa luồng công việc**: Số hóa toàn bộ quy trình từ lúc xe tải nhập kho (Inbound), kiểm định chất lượng (QA), đến lúc bốc dỡ xuất hàng (Outbound).
- **Tối ưu hóa không gian**: Áp dụng Thuật toán tính toán vị trí cất kệ (Smart Put-away) nhằm tối đa hóa hiệu suất sử dụng kệ chứa (Bins).
- **Đảm bảo tính toàn vẹn dữ liệu**: Giải quyết triệt để bài toán xuất âm tồn kho (Race Condition) thường gặp khi nhiều nhân sự cùng thao tác thông qua cơ chế khóa giao dịch (Transaction).
- **Kiểm soát pháp lý**: Thiết lập trạm kiểm duyệt Hải Quan (Customs) như một "Gatekeeper" đối với các luồng hàng hóa Xuất khẩu.

### 1.3 Phạm vi và đối tượng nghiên cứu
- **Đối tượng**: Luồng dữ liệu (Data flow) của quy trình quản lý hàng hóa trong kho.
- **Phạm vi**: Ứng dụng tập trung quản lý theo cấp độ Lô Hàng (Batch). Không tích hợp hệ thống kế toán hoặc máy quét mã vạch vật lý trong giai đoạn này, mà tập trung giả lập luồng nghiệp vụ trên nền tảng Web-based.

---

<a name="chuong-2"></a>
## CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

### 2.1 Nền tảng công nghệ
- **Backend (Node.js & Express)**: Được lựa chọn nhờ khả năng xử lý bất đồng bộ (I/O Non-blocking) xuất sắc, phù hợp cho hệ thống có luồng dữ liệu thời gian thực.
- **Frontend (React.js)**: Sử dụng kiến trúc Component-based để xây dựng Single Page Application (SPA), kết hợp thư viện Ant Design mang lại giao diện (UI) hiện đại, chuyên nghiệp.

### 2.2 Kiến trúc Hệ thống (BCE Pattern)
Hệ thống tuân thủ nghiêm ngặt mô hình thiết kế hướng đối tượng **Boundary - Control - Entity (BCE)**:
- **Boundary**: Lớp giao diện (React) và các Router (Express Routes), đảm nhận nhiệm vụ giao tiếp với Actor (Người dùng) và định tuyến dữ liệu.
- **Control**: Lớp Service/Controller, là trái tim của hệ thống, chứa toàn bộ thuật toán nghiệp vụ (Put-away, FIFO).
- **Entity**: Lớp biểu diễn cấu trúc dữ liệu và tương tác trực tiếp với Database.

### 2.3 Cơ sở dữ liệu NoSQL (Firebase Firestore)
Thay vì dùng Relational DB (SQL) vốn gặp khó khăn trong việc mở rộng schema linh hoạt, dự án sử dụng NoSQL Firestore. Firestore cung cấp cấu trúc lưu trữ Document-based, cực kỳ phù hợp với đặc thù đa dạng chủng loại hàng hóa của kho bãi. Điểm nhấn lớn nhất là cơ chế **Pessimistic/Optimistic Locking** được tận dụng tối đa để bọc các tiến trình nhạy cảm.

### 2.4 Cơ sở lý thuyết thuật toán
- **Thuật toán Tham lam (Greedy) trong Smart Put-away**: Khi nhận yêu cầu cất kệ, thuật toán ưu tiên chọn các kệ có sức chứa khả dụng (`freeSpace = maxWeight - currentWeight`) lớn nhất. Việc sắp xếp ưu tiên này giúp giảm thiểu số lượng lô bị xé lẻ, tiết kiệm chi phí di chuyển của xe nâng.
- **Thuật toán Xuất kho FIFO**: Để xuất kho, hệ thống truy vấn toàn bộ lô hàng của một mã SKU, sắp xếp thứ tự dựa trên `receivedDate` (ngày nhập) tăng dần, và thực hiện vòng lặp khấu trừ (deduction) tuần tự từ lô cũ nhất.

<a name="chuong-3"></a>
## CHƯƠNG 3: PHÂN TÍCH HỆ THỐNG (OOAD)

### 3.1 Sơ đồ Use Case tổng quát
Sơ đồ Use Case thể hiện rõ ranh giới của Hệ thống WMS và sự tương tác của 5 nhóm Actor chính: Thủ kho, Nhân viên KCS, Hải quan, Quản trị viên, và Hệ thống tính toán lõi (System Engine).

![Sơ đồ Use Case WMS](../diagrams_png/usecase.png)
*Hình 3.1: Sơ đồ Use Case tổng quát của Hệ thống WMS*

### 3.2 Đặc tả Use Case chi tiết

**UC01: Lập Phiếu Nhập Kho**
- **Actor**: Thủ kho
- **Tiền điều kiện**: Hàng hóa từ xe tải của Supplier đã cập bến.
- **Luồng sự kiện chính**: Thủ kho chọn nhà cung cấp, nhập mã SKU, số lượng (Qty). Hệ thống tạo bản ghi `InboundOrder` với trạng thái `PENDING_QC`.

**UC03: Chạy Smart Put-away**
- **Actor**: Hệ thống tính toán lõi
- **Tiền điều kiện**: Hàng đã pass khâu QA (`status = PENDING_PUTAWAY`).
- **Luồng sự kiện chính**: Hệ thống truy xuất danh sách Bins rỗng, chạy thuật toán Tham lam phân bổ số lượng hàng vào các Bin phù hợp, trả về Kế hoạch cất kệ (Put-away Plan).

**UC06: Chạy thuật toán FIFO**
- **Actor**: Hệ thống tính toán lõi
- **Tiền điều kiện**: Có yêu cầu tạo Lệnh xuất kho.
- **Luồng sự kiện chính**: Kích hoạt Firestore Transaction. Hệ thống khóa các lô hàng, chạy vòng lặp tìm lô cũ nhất (`receivedDate`) trừ dần tồn kho, cập nhật DB và hoàn tất lệnh.

### 3.3 Đặc tả Sơ đồ Hoạt động (Activity Diagram)

**A. Luồng Nhập Kho (Inbound)**
Luồng nhập kho không chỉ là việc ghi nhận số lượng, mà bắt buộc phải đi qua rào chắn KCS (Kiểm tra chất lượng). Nếu sản phẩm lỗi ngoại quan, nó bị loại bỏ lập tức (`QC_FAILED`). Chỉ những lô hàng đạt yêu cầu mới được kích hoạt thuật toán Smart Put-away để nhân viên lái xe nâng cất lên kệ.

![Luồng Nhập Kho](../diagrams_png/activity_inbound.png)
*Hình 3.2: Sơ đồ Hoạt động Luồng Nhập Kho (Inbound)*

**B. Luồng Xuất Kho (Outbound)**
Quy trình xuất kho được phân nhánh (IF/ELSE) cực kỳ nghiêm ngặt dựa trên cờ hiệu `isExport`. Nếu là hàng nội địa, hệ thống kích hoạt luồng FIFO lấy hàng thẳng. Nếu là hàng xuất khẩu, luồng dữ liệu bị khóa cứng ở trạng thái `CUSTOMS_HOLD` cho đến khi nhân viên Hải Quan đăng nhập và duyệt thông quan.

![Luồng Xuất Kho](../diagrams_png/activity_outbound.png)
*Hình 3.3: Sơ đồ Hoạt động Luồng Xuất Kho (Outbound)*

---

<a name="chuong-4"></a>
## CHƯƠNG 4: THIẾT KẾ HỆ THỐNG

### 4.1 Thiết kế Sơ đồ Lớp (Class Diagram)
Hệ thống tuân thủ thiết kế tĩnh (Static Design) theo stereotype BCE. Khác với thiết kế cơ bản, toàn bộ gánh nặng xử lý dữ liệu được tách rời khỏi giao diện và gán cho các Service Classes (`InventoryService`, `AllocationService`).

![Sơ đồ Lớp BCE](../diagrams_png/class_bce.png)
*Hình 4.1: Sơ đồ Lớp thiết kế theo mô hình Boundary-Control-Entity*

### 4.2 Thiết kế Sơ đồ Tuần tự (Sequence Diagram)
Biểu đồ tuần tự (Sequence Diagram) minh họa tính năng cốt lõi nhất của hệ thống: Tính đồng bộ (Concurrency) và An toàn dữ liệu (Transaction) trong tiến trình Xuất Kho.

![Sơ đồ Tuần Tự](../diagrams_png/sequence_transaction.png)
*Hình 4.2: Sơ đồ Tuần tự tiến trình Transaction Xuất Kho*

### 4.3 Thiết kế Cơ sở dữ liệu (NoSQL)
Thiết kế CSDL sử dụng Firebase Firestore, không có quan hệ ràng buộc khóa ngoại cứng như SQL nhưng đảm bảo tính liên kết mềm qua ID.

**A. Bảng InboundOrders (Phiếu Nhập)**
Lưu trữ thông tin xe hàng đến.
- `orderId` (String) - Khóa chính
- `sku` (String) - Mã sản phẩm
- `qty` (Number) - Số lượng
- `status` (String) - Trạng thái (`PENDING_QC`, `PENDING_PUTAWAY`, `COMPLETED`, `QC_FAILED`)

**B. Bảng InventoryBatches (Tồn Kho Lô Hàng)**
Bảng dữ liệu trọng yếu nhất quản lý sức khỏe tồn kho.
- `batchId` (String) - Khóa chính
- `binId` (String) - Vị trí kệ vật lý (Liên kết mềm tới bảng Bins)
- `qty` (Number) - Tồn kho thực tế
- `receivedDate` (Timestamp) - Ngày nhập (Phục vụ thuật toán FIFO)

**C. Bảng OutboundOrders (Phiếu Xuất)**
- `orderId` (String) - Khóa chính
- `isExport` (Boolean) - Cờ hiệu phân nhánh Hải quan
- `extractionPlan` (Array) - Mảng Object chứa kế hoạch lấy hàng (Bốc Bin nào, trừ bao nhiêu kg) do Hệ thống tính toán.

**D. Bảng Bins (Kệ Hàng)**
- `binId` (String) - Khóa chính
- `maxWeightCapacity` (Number) - Sức chứa tối đa của kệ
- `currentWeight` (Number) - Trọng lượng hiện tại đang chiếm dụng
- `status` (String) - `ACTIVE` hoặc `FULL`.
---

<a name="chuong-5"></a>
## CHƯƠNG 5: THIẾT KẾ GIAO DIỆN & ĐÁNH GIÁ

### 5.1 Giao diện Tổng quan (Dashboard)
Giao diện quản trị kho (Dashboard) được thiết kế theo phong cách Dark Mode hiện đại, sử dụng Ant Design để đảm bảo tính đồng nhất (Consistency). Dashboard cung cấp cái nhìn toàn cảnh về sức khỏe của kho hàng:
- Tổng số lô hàng đang lưu trữ.
- Biểu đồ thống kê sức chứa của toàn bộ kệ Bins (Tỷ lệ lấp đầy).
- Cảnh báo các lô hàng sắp hết hạn (Cận Date) dựa trên chỉ số FEFO.

### 5.2 Giao diện Luồng Nhập Kho & Put-away
Màn hình Inbound cho phép tạo phiếu nhập kho. Điểm nhấn là sau khi nhân viên KCS phê duyệt, hệ thống sẽ bật lên một Modal (Popup) hiển thị **Kế hoạch cất kệ (Put-away Plan)**. Bản kế hoạch này là kết quả chạy ngầm của Thuật toán Tham lam, chỉ rõ cho tài xế xe nâng phải chở bao nhiêu kg hàng đến chính xác kệ nào (VD: 500kg -> ZONE_A_BIN_05).

### 5.3 Giao diện Luồng Xuất Kho & Hải Quan
Màn hình Outbound cung cấp nút bấm "Khai báo Hải quan" (chỉ xuất hiện đối với phiếu xuất có cờ `isExport`). 
- Giao diện của Thủ kho: Bị khóa nút "Bốc hàng" nếu Hải quan chưa duyệt.
- Giao diện của Hải quan: Cung cấp nút "Duyệt thông quan" để mở khóa luồng dữ liệu.

### 5.4 Đánh giá tính toàn vẹn dữ liệu (Kiểm thử Race Condition)
**Kịch bản test**: Hai nhân viên kho dùng 2 trình duyệt khác nhau, cùng nhấn nút "Xuất 500 thùng sữa SKU-A" tại cùng 1 phần nghìn giây (ms).
**Kết quả**: 
Nhờ cơ chế Firestore Transaction (Pessimistic Locking), hệ thống đã xếp hàng 2 yêu cầu này. Giao dịch của nhân viên thứ 1 thành công và trừ kho. Giao dịch của nhân viên thứ 2 bị `Rollback` và báo lỗi đỏ trên màn hình: *"Không đủ tồn kho để xuất"*. Tồn kho tuyệt đối không bị âm, đảm bảo tính ACID trong quản lý ERP Logistics.

---

<a name="ket-luan"></a>
## KẾT LUẬN VÀ KIẾN NGHỊ

### 6.1 Kết quả đạt được
Đồ án đã xây dựng thành công một Hệ thống Quản lý Kho (WMS) có độ phức tạp cao, mô phỏng chính xác nghiệp vụ Logistics thực tế. 
- Hoàn thành thiết kế chuẩn OOAD.
- Cài đặt thành công 2 thuật toán lõi (Greedy Put-away & FIFO Deduction).
- Ngăn chặn hoàn toàn lỗi Race condition.
- Triển khai thành công kiến trúc BCE tách biệt hoàn toàn Business Logic.

### 6.2 Hạn chế và Hướng phát triển
**Hạn chế**: Hệ thống hiện tại chỉ mới mô phỏng môi trường Web-based, chưatích hợp phần cứng IoT (Scanner).
**Hướng phát triển**:
- Tích hợp máy quét mã vạch (Barcode Scanner) hoặc RFID để nhân viên kho thao tác nhanh gọn.
- Tích hợp thêm module Vận tải (TMS - Transport Management System) để ghép nối tạo thành hệ thống Supply Chain hoàn chỉnh.

---
## TÀI LIỆU THAM KHẢO
[1]. Firebase Documentation, *Firestore Transactions and Batched Writes*, 2026.
[2]. Ant Design, *A UI Design Language and React UI library*, 2026.
[3]. Rational Software, *UML Use Case, Activity & Sequence Diagram Standards*, 2026.
