# BỘ CÂU HỎI ĐÁP BẢO VỆ ĐỒ ÁN
(Vũ khí bí mật đối phó với Hội Đồng)

## 1. Về Chức năng & Nghiệp vụ (Domain Knowledge)
**Q: Tại sao phải tách riêng Phiếu Nhập (Inbound) và Tồn Kho (Inventory)? Sao không cộng thẳng số lượng vào bảng Sản phẩm?**
A: Đây là chuẩn của hệ thống kho Enterprise. Nếu cộng gộp lại thành 1 số tổng (VD: Sản phẩm A có 1000 cái), ta sẽ không thể quản lý được **Lô hàng (Batch)**. Mà không có Batch thì không thể biết lô nào sắp hết hạn (Date) để ưu tiên xuất trước (FEFO), cũng không truy vết (Traceability) được lô nào đang bị lỗi QA để thu hồi.

**Q: Khi hàng về bị lỗi thì hệ thống xử lý sao?**
A: Ở luồng Nhập kho, sau khi tạo phiếu `PENDING_QC`, nhân viên KCS sẽ vào màn hình QA. Nếu phát hiện lỗi ngoại quan, họ bấm "Lỗi", hệ thống sẽ đổi cờ thành `QC_FAILED` và hàng bị chuyển sang bãi phế phẩm, tuyệt đối không được kích hoạt thuật toán cất kệ (Put-away).

**Q: Chức năng Hải Quan (Customs) trong đồ án này đóng vai trò gì? Khá thừa thãi?**
A: Trái lại, nó là một Checkpoint bảo mật luồng dữ liệu (Status Lock). Trong thực tế Logistics, hàng Xuất Khẩu/Nhập Khẩu bị ràng buộc pháp lý pháp luật. Chức năng Hải Quan của em đóng vai trò "Gatekeeper" (Người gác cổng). Nếu một phiếu xuất có cờ `isExport = true`, nó sẽ bị hệ thống khóa cứng thành `CUSTOMS_HOLD`. Thủ kho có muốn bấm xuất lên xe tải cũng không được, cho đến khi nhân viên Hải Quan bấm Duyệt để chuyển thành `READY_FOR_DISPATCH`.

## 2. Về Thuật Toán & Xử Lý Đồng Thời
**Q: Em dùng thuật toán gì để xuất kho?**
A: Em dùng FIFO (First-In-First-Out) kết hợp Firestore Transaction. Cụ thể, khi có yêu cầu xuất, hệ thống query toàn bộ lô hàng của SKU đó, Sort theo thuộc tính `receivedDate` cũ nhất lên trước. Sau đó dùng vòng lặp trừ dần số lượng (Deduction) qua từng lô cho đến khi đủ số lượng yêu cầu.

**Q: Lỡ có 2 nhân viên sale cùng bấm xuất kho 1 mã hàng thì sao? Có bị xuất âm kho không?**
A: Dạ không thưa thầy. Khác với code CRUD bình thường (Read -> Check -> Write) sẽ gây ra lỗi Race Condition (Xuất âm). Hệ thống của em được bọc bên trong một `db.runTransaction()`. Đây là cơ chế Khóa bi quan (Pessimistic/Optimistic Locking) của Database. Giao dịch của 2 nhân viên sẽ được xếp hàng. Nếu nhân viên A xuất hết, Database thay đổi, giao dịch của nhân viên B sẽ bị Rollback và báo lỗi "Không đủ tồn kho" ngay lập tức, dữ liệu an toàn tuyệt đối 100%.

## 3. Về Kiến Trúc & Thiết Kế OOAD
**Q: Vì sao em không viết thẳng logic tính toán FIFO vào trong OutboundController?**
A: Để tuân thủ nguyên lý **Single Responsibility (SRP)** trong bộ SOLID và mô hình Boundary-Control-Entity. Controller chỉ có nhiệm vụ Validate Request và Parse Payload. Logic lõi (Business Logic) cực kỳ phức tạp được em gói (Encapsulate) vào các class Service chuyên biệt như `InventoryService` và `AllocationService`. Việc này giúp sau này em có thể viết Unit Test cho thuật toán dễ dàng mà không cần phải gọi API (Mocking).
