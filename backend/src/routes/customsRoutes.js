const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

router.get('/', async (req, res) => {
    try {
        const snapshot = await db.collection('OutboundOrders').where('status', '==', 'CUSTOMS_HOLD').get();
        const data = snapshot.docs.map(doc => ({ key: doc.id, docId: doc.id, ...doc.data() }));
        res.status(200).json({ success: true, data });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

router.post('/approve', async (req, res) => {
    try {
        const { orderId } = req.body;
        await db.collection('OutboundOrders').doc(orderId).update({ status: 'READY_FOR_DISPATCH' });
        res.status(200).json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

module.exports = router;
