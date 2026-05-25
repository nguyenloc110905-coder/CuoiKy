const { db } = require('../config/firebase');

class AllocationService {
  /**
   * Thuật toán Smart Put-away (AI Allocation Algorithm)
   * Phân bổ vị trí tối ưu cho hàng hóa nhập kho dựa trên: Sức chứa Bin và Trọng lượng hàng.
   */
  static async smartPutAway(orderId, items) {
    const inboundRef = db.collection('InboundOrders').doc(orderId);
    
    return await db.runTransaction(async (t) => {
      const orderDoc = await t.get(inboundRef);
      if (orderDoc.exists && orderDoc.data().status !== 'PENDING_PUTAWAY') {
        throw new Error('Đơn hàng không ở trạng thái chờ cấp phát vị trí.');
      }

      let putAwayPlan = [];
      let updatedBins = [];

      // Lấy tất cả Bins (Trong thực tế sẽ dùng query phân trang hoặc cache)
      const binsSnapshot = await t.get(db.collection('Bins'));
      let availableBins = [];
      binsSnapshot.forEach(doc => availableBins.push({ id: doc.id, ...doc.data(), ref: doc.ref }));
      
      // Khởi tạo bins nếu trống trên database để chạy mock
      if (availableBins.length === 0) {
         // Mock logic
         for(let i=1; i<=10; i++) {
            availableBins.push({ id: `ZONE_A_BIN_0${i}`, maxWeightCapacity: 1000, currentWeight: 0, status: 'ACTIVE' });
         }
      }

      // Xử lý từng mặt hàng
      for (const item of items) {
        let remainingQty = item.qty;
        let itemPlan = [];

        // Sắp xếp Bins ưu tiên Bin nào còn nhiều không gian nhất (Greedy Algorithm)
        availableBins.sort((a, b) => (b.maxWeightCapacity - b.currentWeight) - (a.maxWeightCapacity - a.currentWeight));

        for (const bin of availableBins) {
          if (remainingQty <= 0) break;
          const freeSpace = bin.maxWeightCapacity - bin.currentWeight;
          if (freeSpace <= 0) continue;

          // Giả sử 1 item = 1kg
          const allocateQty = Math.min(remainingQty, freeSpace);
          remainingQty -= allocateQty;
          
          bin.currentWeight += allocateQty; // Cập nhật local
          
          if (bin.ref) {
              updatedBins.push({ ref: bin.ref, newWeight: bin.currentWeight });
          }

          itemPlan.push({ binId: bin.id, allocatedQty: allocateQty });
        }

        if (remainingQty > 0) {
          throw new Error(`[LỖI SỨC CHỨA] Không đủ không gian kho cho SKU: ${item.sku}. Thiếu: ${remainingQty} vị trí.`);
        }

        putAwayPlan.push({ sku: item.sku, plan: itemPlan });
      }

      // Commit changes
      updatedBins.forEach(b => t.update(b.ref, { currentWeight: b.newWeight }));
      
      // Update Order Status
      t.set(inboundRef, { 
          status: 'COMPLETED',
          putAwayPlan: putAwayPlan,
          updatedAt: new Date()
      }, { merge: true });

      return { success: true, putAwayPlan };
    });
  }
}

module.exports = AllocationService;
