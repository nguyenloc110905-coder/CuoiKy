# Các Thuật Toán Cốt Lõi (Business Algorithms)

Dự án này vượt ra khỏi mức CRUD thông thường nhờ việc áp dụng 2 thuật toán mô phỏng cực kỳ sát với các hệ thống ERP/WMS thực tế của SAP hoặc Oracle.

## 1. Thuật toán Smart Put-away (Greedy Algorithm)
**Bài toán:** Hàng nhập về kho (VD: 500 thùng sữa) cần được cất lên kệ. Không thể cất bừa bãi vì các Kệ (Bins) có tải trọng giới hạn. Làm sao để nhân viên xe nâng biết nên cất vào đâu?

**Giải pháp:**
Hệ thống sử dụng một biến thể của thuật toán Tham lam (Greedy Algorithm):
1. Load toàn bộ danh sách Bins có sẵn trong kho.
2. Tính toán sức chứa khả dụng của từng Bin: `freeSpace = maxWeightCapacity - currentWeight`.
3. Lọc bỏ các Bin đầy (`freeSpace <= 0`).
4. **Sort (Sắp xếp ưu tiên)**: Sắp xếp danh sách Bin theo `freeSpace` giảm dần. Ưu tiên cất vào các kệ rộng nhất trước để tránh phân mảnh hàng hóa quá nhiều.
5. Lặp qua danh sách Bin đã xếp, nhét dần số lượng (Qty) hàng vào cho đến khi hết hàng hoặc hết sức chứa.
6. Trả về cho Frontend bản Kế hoạch Cấp phát (`putAwayPlan`).

*Ưu điểm:* Code chạy O(N log N) nhanh gọn, đảm bảo không bao giờ có chuyện kệ 1000kg bị nhét 1200kg gây sập kệ vật lý.

## 2. Thuật toán Xuất Kho FIFO (First-In-First-Out) kết hợp Firestore Transaction
**Bài toán:** Khách hàng đặt mua 200 thùng sữa SKU-A. Trong kho đang có 3 lô hàng nhập ở 3 ngày khác nhau: Lô 1 (100 thùng), Lô 2 (150 thùng), Lô 3 (300 thùng). Làm sao bốc dỡ chuẩn xác mà không bị âm tồn kho nếu có 2 nhân viên kho cùng bấm nút xuất 1 lúc?

**Giải pháp:**
1. **Khóa dữ liệu (Locking)**: Mở một `Firestore Transaction` (Giao dịch nguyên tử). Mọi thao tác đọc/ghi bên trong block này bị cô lập. Nếu 2 người cùng click, 1 người sẽ phải đợi người kia xong, nếu tồn kho bị cạn, người thứ 2 sẽ bị từ chối (Rollback). Loại bỏ hoàn toàn lỗi **Race Condition**.
2. **Quét tồn kho**: Query toàn bộ `InventoryBatches` có `sku` khớp.
3. **Sort (Sắp xếp FIFO)**: `batches.sort((a,b) => a.receivedDate - b.receivedDate)`. Lô hàng nào nhập cũ nhất sẽ nằm trên đầu mảng.
4. **Trừ dần (Deduction)**: 
   - Rút 100 thùng từ Lô 1 -> Lô 1 còn 0 thùng (Trạng thái chuyển thành "Hết Hàng"). Vẫn thiếu 100.
   - Rút tiếp 100 thùng từ Lô 2 -> Lô 2 còn 50 thùng. Đã đủ yêu cầu.
   - Dừng lặp.
5. **Ghi (Commit)**: Lưu trạng thái mới của Lô 1, Lô 2, và xuất ra Kế hoạch Bốc dỡ (Extraction Plan) cho nhân viên kho.
