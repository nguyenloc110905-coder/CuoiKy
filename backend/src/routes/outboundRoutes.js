const express = require('express');
const router = express.Router();
const OutboundController = require('../controllers/outboundController');

// Route API: Tạo và xử lý logic xuất kho đơn hàng (Sử dụng FIFO)
// Endpoint: POST /api/v1/outbound/process
router.post('/process', OutboundController.processOutbound);

router.get('/', async (req, res) => {
    const { db } = require('../config/firebase');
    try {
        const snapshot = await db.collection('OutboundOrders').get();
        const data = snapshot.docs.map(doc => ({ key: doc.id, id: doc.id, ...doc.data() }));
        res.status(200).json({ success: true, data });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

module.exports = router;
