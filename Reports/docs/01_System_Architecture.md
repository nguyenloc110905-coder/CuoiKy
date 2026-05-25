# Kiến trúc Hệ thống WMS (Warehouse Management System)

## 1. Tổng quan Kiến trúc (Architecture Overview)
Hệ thống được thiết kế theo mô hình **Client-Server 3-Tier** hiện đại, kết hợp với CSDL NoSQL thời gian thực.
- **Frontend (Client)**: React.js (Vite) + Ant Design + Chart.js. Chịu trách nhiệm hiển thị giao diện UI/UX Dark Theme, cung cấp biểu đồ thống kê, và nhận thao tác từ người dùng.
- **Backend (Server)**: Node.js + Express.js. Chịu trách nhiệm xử lý các luồng nghiệp vụ kinh doanh (Business Logic) phức tạp như thuật toán Put-away, tính toán FIFO, và bảo vệ tính toàn vẹn của dữ liệu thông qua cơ chế khóa (Locks/Transactions).
- **Database (Data Tier)**: Firebase Firestore (NoSQL). Cung cấp cơ sở dữ liệu phi cấu trúc, hỗ trợ khả năng đồng bộ thời gian thực và tự động scale cho doanh nghiệp lớn.

## 2. Mô hình phân lớp BCE (Boundary - Control - Entity)
Để đảm bảo tính linh hoạt và dễ bảo trì theo đúng nguyên lý thiết kế hướng đối tượng (OOAD), Backend được chia thành 3 lớp rõ rệt:

1. **Boundary (Routes)**:
   - Các file như `inboundRoutes.js`, `outboundRoutes.js`.
   - Vai trò: Tiếp nhận HTTP Request từ Frontend, trích xuất dữ liệu (body, params) và phản hồi HTTP Response (200 OK, 400 Bad Request).
   - Không chứa bất kỳ logic nghiệp vụ nào.

2. **Control (Controllers & Services)**:
   - **Controllers** (e.g., `outboundController.js`): Điều phối luồng, kiểm tra dữ liệu đầu vào (Validation) cơ bản, xác thực người dùng (Auth).
   - **Services** (e.g., `AllocationService.js`, `InventoryService.js`): **Trái tim của hệ thống**. Chứa các thuật toán phức tạp như Smart Put-away (Greedy) và thuật toán xuất kho FIFO. Đây là nơi thực thi Firestore Transaction.

3. **Entity (Models/Database)**:
   - Trong kiến trúc này, Entity không phải là các Class cứng nhắc truyền thống, mà là các Collections trong NoSQL (InboundOrders, InventoryBatches, OutboundOrders).
   - Dữ liệu được định dạng dưới dạng Document (JSON) linh hoạt, phù hợp với nghiệp vụ Logistics liên tục thay đổi cấu trúc hàng hóa.
