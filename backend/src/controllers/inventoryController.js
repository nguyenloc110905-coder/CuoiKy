const { db } = require('../config/firebase');

class InventoryController {
    static async getBatches(req, res) {
        try {
            const snapshot = await db.collection('InventoryBatches').get();
            const batches = snapshot.docs.map(doc => ({ key: doc.id, batchId: doc.id, ...doc.data() }));
            return res.status(200).json({ success: true, data: batches });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getBins(req, res) {
        try {
            const snapshot = await db.collection('Bins').get();
            const bins = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return res.status(200).json({ success: true, data: bins });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = InventoryController;
