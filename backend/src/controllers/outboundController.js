const InventoryService = require('../services/inventoryService');

class OutboundController {
    /**
     * API Handler cho yêu cầu xuất kho Outbound
     */
    static async processOutbound(req, res) {
        try {
            const { orderId, items, customer, sku, qty, date } = req.body;
            
            // Lấy thông tin user từ middleware xác thực (mock)
            const userId = req.user?.uid || 'ADMIN_TEST_UID';

            // Validate Input cơ bản
            if (!orderId || !items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Thiếu thông tin orderId hoặc danh sách items không hợp lệ.' 
                });
            }

            console.log(`[Outbound Controller] Đang xử lý xuất kho cho đơn hàng: ${orderId}...`);
            
            // Gọi Service thực thi Logic Transaction phức tạp
            const orderMeta = { customer, sku, qty, date };
            const result = await InventoryService.processOutboundFIFO(orderId, items, userId, orderMeta);
            
            return res.status(200).json({
                success: true,
                message: 'Đơn hàng xuất kho đã được xử lý thành công, đang chờ kiểm định QA/QC.',
                data: result
            });
        } catch (error) {
            console.error(`[Outbound Controller Error]`, error.message);
            
            // Xử lý các loại lỗi đặc thù (Thiếu tồn kho)
            if (error.message.includes('LỖI TỒN KHO')) {
                return res.status(400).json({ 
                    success: false, 
                    message: error.message 
                });
            }
            
            // Lỗi hệ thống hoặc lỗi Transaction
            return res.status(500).json({ 
                success: false, 
                message: error.message || 'Internal Server Error' 
            });
        }
    }
}

module.exports = OutboundController;
