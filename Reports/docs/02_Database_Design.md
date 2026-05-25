# Thiết kế CSDL (NoSQL Database Design)

Khác với Relational DB truyền thống (SQL), hệ thống này sử dụng **Firebase Firestore (NoSQL)** để đạt tốc độ đọc/ghi siêu nhanh và linh hoạt. Tuy nhiên, nó vẫn tuân thủ các quy tắc ràng buộc logic thông qua Transaction Backend.

## 1. Collection `InboundOrders` (Phiếu Nhập)
Đại diện cho một chuyến xe tải chở hàng đến kho.
- `orderId`: String (PK) - Mã phiếu nhập (VD: INB_2026_001)
- `supplier`: String - Tên nhà cung cấp
- `sku`: String - Mã sản phẩm
- `qty`: Integer - Số lượng yêu cầu nhập
- `status`: String - Trạng thái (`PENDING_QC`, `PENDING_PUTAWAY`, `COMPLETED`, `QC_FAILED`)
- `date`: String - Ngày tạo phiếu

## 2. Collection `InventoryBatches` (Lô Hàng Tồn Kho)
Đây là bảng dữ liệu quan trọng nhất. Mỗi lần nhập hàng thành công, 1 Batch (Lô) sẽ được tạo ra, mang theo thông tin hạn sử dụng (FEFO) và Vị trí vật lý.
- `batchId`: String (PK) - Mã lô duy nhất (VD: BATCH_1739...)
- `sku`: String - Mã sản phẩm
- `name`: String - Tên sản phẩm hiển thị
- `qty`: Integer - Số lượng còn lại trên kệ (Sẽ bị trừ dần khi xuất kho)
- `binId`: String - Vị trí cất hàng (VD: ZONE_A_BIN_05)
- `receivedDate`: String/Timestamp - Ngày nhập kho (Dùng cho thuật toán FIFO)
- `expiryDate`: String - Ngày hết hạn (Dùng cho FEFO)
- `status`: String - Trạng thái lô (`Tốt`, `Cận Date`, `Sắp hết`, `Hết Hàng`)

## 3. Collection `OutboundOrders` (Phiếu Xuất)
Đại diện cho lệnh lấy hàng ra khỏi kho để giao cho Khách.
- `orderId`: String (PK) - Mã phiếu xuất (VD: OUT_2026_991)
- `customer`: String - Khách hàng / Điểm đến
- `isExport`: Boolean - Có phải hàng xuất khẩu không? (Xác định luồng Hải Quan)
- `status`: String - `CUSTOMS_HOLD` (Bị khóa bởi hải quan), `READY_FOR_DISPATCH` (Đã duyệt, sẵn sàng giao)
- `extractionPlan`: Array - Bản kế hoạch bốc dỡ do Hệ thống tính toán (Lấy từ Bin nào, bao nhiêu cái).

## 4. Collection `Bins` (Vị Trí Lưu Trữ)
Lưu trữ thông tin vật lý của các kệ hàng trong kho.
- `binId`: String (PK)
- `maxWeightCapacity`: Float - Sức chứa tối đa (kg)
- `currentWeight`: Float - Trọng lượng hiện tại đang chứa
- `status`: String - `ACTIVE`, `FULL`, `MAINTENANCE`
