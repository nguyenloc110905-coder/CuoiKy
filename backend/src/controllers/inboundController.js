const AllocationService = require('../services/allocationService');
const { db } = require('../config/firebase');

class InboundController {
    static async processPutAway(req, res) {
        try {
            const { orderId, items } = req.body;
            
            if (!orderId || !items) {
                return res.status(400).json({ success: false, message: 'Thiếu dữ liệu Put-away' });
            }
            
            // Giả lập lưu đơn hàng vào DB trước khi chạy thuật toán nếu chưa có
            const orderRef = db.collection('InboundOrders').doc(orderId);
            const doc = await orderRef.get();
            if(!doc.exists) {
                await orderRef.set({ orderId, status: 'PENDING_PUTAWAY', items });
            } else {
                await orderRef.update({ status: 'PENDING_PUTAWAY' });
            }

            console.log(`[Inbound] Running Smart Put-Away Algorithm cho đơn ${orderId}`);
            const result = await AllocationService.smartPutAway(orderId, items);
            
            return res.status(200).json({
                success: true,
                message: 'Phân bổ trí tuệ nhân tạo (Put-away) hoàn tất.',
                data: result
            });
        } catch (error) {
            console.error(`[Inbound Error]`, error.message);
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = InboundController;
