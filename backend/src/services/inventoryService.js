const { db, admin } = require('../config/firebase');

/**
 * Service xử lý các nghiệp vụ Inventory theo logic FIFO/LIFO
 * Yêu cầu cốt lõi của Kiến trúc là xử lý Transaction trên NoSQL (Firestore)
 */
class InventoryService {
  /**
   * Tính toán và thực hiện xuất kho (Outbound) dựa trên thuật toán FIFO sử dụng Firestore Transaction
   * @param {string} orderId 
   * @param {Array<{sku: string, requestedQty: number}>} items 
   * @param {string} userId 
   */
  static async processOutboundFIFO(orderId, items, userId, orderMeta = {}) {
    const outboundRef = db.collection('OutboundOrders').doc(orderId);
    
    // Sử dụng runTransaction để khóa dữ liệu, tránh Race Conditions (xuất âm kho)
    return await db.runTransaction(async (t) => {
      // 1. Đọc trạng thái đơn hàng trước (Read)
      const orderDoc = await t.get(outboundRef);
      if (orderDoc.exists && orderDoc.data().status !== 'PENDING') {
        throw new Error('Đơn hàng đã được xử lý hoặc không hợp lệ.');
      }

      let totalExtractionPlan = [];
      let updatedBatches = [];
      let updatedBins = [];

      // 2. Xử lý từng Item trong Order
      for (const item of items) {
        const { sku, requestedQty } = item;
        let remainingQty = requestedQty;
        
        // TRUY VẤN: Tìm các lô hàng chứa SKU
        // Lọc trong bộ nhớ để tránh lỗi Missing Index của Firestore
        const batchesQuery = db.collection('InventoryBatches')
                               .where('sku', '==', sku);
        
        const batchesSnapshot = await t.get(batchesQuery);
        let batches = [];
        batchesSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.qty > 0) {
                batches.push({ id: doc.id, ...data, ref: doc.ref });
            }
        });
        
        // ỨNG DỤNG FIFO: Sắp xếp theo ngày nhập (receivedDate) cũ nhất xuất trước
        batches.sort((a, b) => {
            const timeA = a.receivedDate ? (a.receivedDate.toMillis ? a.receivedDate.toMillis() : new Date(a.receivedDate).getTime()) : 0;
            const timeB = b.receivedDate ? (b.receivedDate.toMillis ? b.receivedDate.toMillis() : new Date(b.receivedDate).getTime()) : 0;
            return timeA - timeB;
        });

        // Kiểm tra tổng tồn
        let totalAvailable = batches.reduce((sum, b) => sum + (b.qty || 0), 0);
        if (totalAvailable < requestedQty) {
          throw new Error(`[LỖI TỒN KHO] Không đủ số lượng cho SKU: ${sku}. Yêu cầu: ${requestedQty}, Thực tế: ${totalAvailable}`);
        }

        let itemExtractionPlan = [];

        // Trừ dần số lượng theo từng lô (Batch)
        for (const batch of batches) {
          if (remainingQty <= 0) break;

          const extractQty = Math.min(batch.qty, remainingQty);
          remainingQty -= extractQty;
          
          const newQty = batch.qty - extractQty;

          // Lưu kế hoạch cập nhật số lượng Batch
          updatedBatches.push({
            ref: batch.ref,
            newQty: newQty,
            newStatus: newQty === 0 ? 'Hết Hàng' : batch.status
          });

          // Lưu kế hoạch cập nhật tải trọng Bin (nếu quản lý sức chứa vật lý)
          if (batch.binId) {
            const binRef = db.collection('Bins').doc(batch.binId);
            const binDoc = await t.get(binRef);
            
            if (binDoc.exists) {
                const binData = binDoc.data();
                const weightReduced = extractQty * 1; // Mock: 1 đơn vị hàng = 1kg
                
                updatedBins.push({
                    ref: binRef,
                    newWeight: Math.max(0, (binData.currentWeight || 0) - weightReduced)
                });
            }
          }

          // Chi tiết kế hoạch bốc dỡ cho tài xế/kho bãi
          itemExtractionPlan.push({
            batchId: batch.id,
            binId: batch.binId,
            qtyToExtract: extractQty
          });
        }

        totalExtractionPlan.push({
          sku,
          requestedQty,
          fulfilledQty: requestedQty,
          plan: itemExtractionPlan
        });
      }

      // THỰC HIỆN WRITE (Cập nhật dữ liệu sau khi mọi tính toán hoàn tất)
      // 1. Cập nhật các Batches
      updatedBatches.forEach(b => t.update(b.ref, { qty: b.newQty, status: b.newStatus }));

      // 2. Cập nhật Bins
      updatedBins.forEach(b => t.update(b.ref, { currentWeight: b.newWeight }));

      // 3. Cập nhật OutboundOrder
      const orderData = {
        orderId,
        status: orderMeta.isExport ? 'CUSTOMS_HOLD' : 'READY_FOR_DISPATCH', // Nếu là hàng xuất khẩu, khóa hải quan
        ...orderMeta,
        items: items.map(i => ({
            ...i,
            fulfilledQty: i.requestedQty
        })),
        extractionPlan: totalExtractionPlan,
        processedBy: userId,
        processedAt: admin.firestore.FieldValue.serverTimestamp() || new Date()
      };

      t.set(outboundRef, orderData, { merge: true });

      return { success: true, status: orderData.status, extractionPlan: totalExtractionPlan };
    });
  }
}

module.exports = InventoryService;
