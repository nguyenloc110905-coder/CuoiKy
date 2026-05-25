require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const outboundRoutes = require('./routes/outboundRoutes');
const inboundRoutes = require('./routes/inboundRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const qaRoutes = require('./routes/qaRoutes');
const customsRoutes = require('./routes/customsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ================= Middlewares =================
app.use(cors()); // Cho phép Cross-Origin từ React Frontend
app.use(express.json()); // Parse JSON body
app.use(morgan('dev')); // Logger HTTP Request

// ================= API Routes =================
// Root Test Route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Enterprise Logistics WMS API is running',
        version: '1.0.0',
        bce_architecture: true
    });
});

// Phân hệ In/Outbound
app.use('/api/v1/outbound', outboundRoutes);
app.use('/api/v1/inbound', inboundRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/qa', qaRoutes);
app.use('/api/v1/customs', customsRoutes);

// ================= Error Handling =================
// Catch-all cho các route không tồn tại
app.use((req, res, next) => {
    res.status(404).json({ success: false, message: 'Route không tồn tại' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('[Global Error]', err.stack);
    res.status(500).json({ success: false, message: 'Lỗi hệ thống máy chủ WMS' });
});

// ================= Bật Server =================
app.listen(PORT, () => {
    console.log(`[WMS Server] Server đã khởi động tại http://localhost:${PORT}`);
    console.log(`[WMS Server] Môi trường: ${process.env.NODE_ENV || 'development'}`);
});
