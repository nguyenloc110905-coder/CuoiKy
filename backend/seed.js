const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const seedData = async () => {
  try {
    console.log("Bắt đầu dọn dẹp dữ liệu cũ...");
    const collections = ['Bins', 'InventoryBatches', 'InboundOrders', 'OutboundOrders', 'QA_Inspections', 'Customs_Declarations'];
    
    // Simple delete for small datasets
    for (const collection of collections) {
      const snapshot = await db.collection(collection).get();
      const batch = db.batch();
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      console.log(`Đã xóa sạch ${collection}`);
    }

    console.log("Bắt đầu Seed dữ liệu đa dạng...");
    
    // 1. Seed Bins
    const binBatch = db.batch();
    for(let i=1; i<=20; i++) {
        let zone = i <= 5 ? 'A' : (i <= 10 ? 'B' : (i <= 15 ? 'C' : 'D'));
        let docRef = db.collection('Bins').doc(`ZONE_${zone}_BIN_${String(i).padStart(2, '0')}`);
        binBatch.set(docRef, {
            maxWeightCapacity: Math.floor(Math.random() * 5000) + 2000,
            currentWeight: Math.floor(Math.random() * 1500),
            zone: zone,
            status: 'ACTIVE'
        });
    }
    await binBatch.commit();
    console.log("Seeded Bins");

    // 2. Seed InventoryBatches
    const items = [
        { sku: 'SKU-ELEC-IP15', name: 'iPhone 15 Pro Max', category: 'Electronics' },
        { sku: 'SKU-ELEC-MAC', name: 'MacBook Pro M3', category: 'Electronics' },
        { sku: 'SKU-COLD-BEEF', name: 'Thịt Bò Kobe (Đông lạnh)', category: 'Cold Chain' },
        { sku: 'SKU-COLD-SALM', name: 'Cá Hồi Na Uy', category: 'Cold Chain' },
        { sku: 'SKU-FURN-SOFA', name: 'Sofa Da Cao Cấp', category: 'Furniture' },
        { sku: 'SKU-FURN-BED', name: 'Giường Ngủ Gỗ Sồi', category: 'Furniture' },
        { sku: 'SKU-FMCG-MILK', name: 'Sữa Tươi Tiệt Trùng', category: 'FMCG' },
    ];
    
    const batchData = db.batch();
    for(let i=1; i<=30; i++) {
        let item = items[Math.floor(Math.random() * items.length)];
        let statusList = ['Sắp hết', 'Cận Date', 'Tốt'];
        let docRef = db.collection('InventoryBatches').doc(`BATCH_2026_${String(1000+i)}`);
        batchData.set(docRef, {
            sku: item.sku,
            name: item.name,
            qty: Math.floor(Math.random() * 800) + 50,
            binId: `ZONE_${['A','B','C','D'][Math.floor(Math.random()*4)]}_BIN_${String(Math.floor(Math.random()*5)+1).padStart(2, '0')}`,
            receivedDate: `2026-05-${String(Math.floor(Math.random()*25)+1).padStart(2, '0')}`,
            expiryDate: `2026-${String(Math.floor(Math.random()*6)+6).padStart(2, '0')}-${String(Math.floor(Math.random()*28)+1).padStart(2, '0')}`,
            status: statusList[Math.floor(Math.random()*statusList.length)]
        });
    }
    await batchData.commit();
    console.log("Seeded InventoryBatches");

    // 3. Seed InboundOrders
    const inboundBatch = db.batch();
    const suppliers = ['Apple Inc', 'Sony', 'Vinamilk', 'IKEA', 'Hokkaido Farms'];
    for(let i=1; i<=15; i++) {
        let docRef = db.collection('InboundOrders').doc(`INB_2026_${String(i).padStart(3, '0')}`);
        let item = items[Math.floor(Math.random() * items.length)];
        inboundBatch.set(docRef, {
            supplier: suppliers[Math.floor(Math.random() * suppliers.length)],
            sku: item.sku,
            qty: Math.floor(Math.random() * 500) + 100,
            status: i % 3 === 0 ? 'COMPLETED' : 'PENDING_QC',
            date: `2026-05-${String(Math.floor(Math.random()*25)+1).padStart(2, '0')}`
        });
    }
    await inboundBatch.commit();
    console.log("Seeded InboundOrders");

    // 4. Seed OutboundOrders
    const outboundBatch = db.batch();
    const customers = ['Viettel Store', 'FPT Shop', 'CoopMart', 'WinMart', 'Nhà Hàng 5 Sao'];
    for(let i=1; i<=15; i++) {
        let docRef = db.collection('OutboundOrders').doc(`OUT_2026_${String(i).padStart(3, '0')}`);
        let item = items[Math.floor(Math.random() * items.length)];
        outboundBatch.set(docRef, {
            customer: customers[Math.floor(Math.random() * customers.length)],
            sku: item.sku,
            qty: Math.floor(Math.random() * 200) + 10,
            status: i % 4 === 0 ? 'READY_FOR_DISPATCH' : (i % 3 === 0 ? 'PENDING_CUSTOMS' : 'PENDING_ALLOCATION'),
            date: `2026-05-${String(Math.floor(Math.random()*25)+1).padStart(2, '0')}`
        });
    }
    await outboundBatch.commit();
    console.log("Seeded OutboundOrders");

    // 5. QA & Customs
    const qaBatch = db.batch();
    for(let i=1; i<=5; i++) {
        let docRef = db.collection('QA_Inspections').doc(`QA_2026_${String(i).padStart(3, '0')}`);
        qaBatch.set(docRef, {
            batchId: `BATCH_2026_${String(1000+i)}`,
            sku: items[i%items.length].sku,
            qty: 150 + i*10,
            status: 'PENDING_QC',
            inspector: 'Pending'
        });
    }
    await qaBatch.commit();
    console.log("Seeded QA_Inspections");

    const cusBatch = db.batch();
    for(let i=1; i<=5; i++) {
        let docRef = db.collection('Customs_Declarations').doc(`CUS_VN_${Math.floor(Math.random()*900000)+100000}`);
        cusBatch.set(docRef, {
            refOrder: i % 2 === 0 ? `INB_2026_00${i}` : `OUT_2026_00${i}`,
            taxAmount: `${Math.floor(Math.random()*50) + 5},000,000 VND`,
            status: 'CUSTOMS_HOLD'
        });
    }
    await cusBatch.commit();
    console.log("Seeded Customs_Declarations");

    console.log("SEEDING HOÀN TẤT THÀNH CÔNG!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi seed:", error);
    process.exit(1);
  }
};

seedData();
