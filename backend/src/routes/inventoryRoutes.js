const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/inventoryController');

router.get('/batches', InventoryController.getBatches);
router.get('/bins', InventoryController.getBins);

module.exports = router;
