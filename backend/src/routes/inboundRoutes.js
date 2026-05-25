const express = require('express');
const router = express.Router();
const InboundController = require('../controllers/inboundController');

router.post('/putaway', InboundController.processPutAway);

router.post('/create', async (req, res) => {
    const { db } = require('../config/firebase');
    try {
        const { orderId, supplier, sku, qty } = req.body;
        await db.collection('InboundOrders').doc(orderId).set({
            supplier, sku, qty, status: 'PENDING_QC', date: new Date().toISOString().split('T')[0]
        });
        res.status(200).json({ success: true });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

router.get('/', async (req, res) => {
    const { db } = require('../config/firebase');
    try {
        const snapshot = await db.collection('InboundOrders').get();
        const data = snapshot.docs.map(doc => ({ key: doc.id, id: doc.id, ...doc.data() }));
        res.status(200).json({ success: true, data });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

module.exports = router;
