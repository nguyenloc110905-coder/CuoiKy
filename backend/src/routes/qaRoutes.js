const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const AllocationService = require('../services/allocationService');

// Lấy danh sách phiếu nhập đang chờ QC
router.get('/pending', async (req, res) => {
    try {
        const snapshot = await db.collection('InboundOrders').where('status', '==', 'PENDING_QC').get();
        const data = snapshot.docs.map(doc => ({ key: doc.id, orderId: doc.id, ...doc.data() }));
        res.status(200).json({ success: true, data });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// Phê duyệt QA và trigger cất kho
router.post('/approve', async (req, res) => {
    try {
        const { orderId, sku, qty } = req.body;
        
        // 1. Cập nhật trạng thái InboundOrder thành PENDING_PUTAWAY để chạy thuật toán
        await db.collection('InboundOrders').doc(orderId).update({ status: 'PENDING_PUTAWAY' });

        // 2. Chạy thuật toán Smart Put-away
        const result = await AllocationService.smartPutAway(orderId, [{ sku, qty }]);

        // 3. Tạo 1 Lô hàng (Batch) mới trong InventoryBatches
        const batchId = `BATCH_${Date.now()}`;
        const binId = result.putAwayPlan[0].plan[0].binId; // Lấy Bin đầu tiên được gợi ý
        
        await db.collection('InventoryBatches').doc(batchId).set({
            sku: sku,
            name: `Hàng nhập từ ${orderId}`,
            qty: qty,
            binId: binId,
            receivedDate: new Date().toISOString().split('T')[0],
            expiryDate: '2027-12-31',
            status: 'Tốt'
        });

        res.status(200).json({ success: true, message: 'Đã duyệt QA và Cất kho thành công', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: e.message });
    }
});

// Từ chối QA
router.post('/reject', async (req, res) => {
    try {
        const { orderId } = req.body;
        await db.collection('InboundOrders').doc(orderId).update({ status: 'QC_FAILED' });
        res.status(200).json({ success: true, message: 'Đã từ chối lô hàng' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

module.exports = router;
