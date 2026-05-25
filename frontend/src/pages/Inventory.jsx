import React, { useState, useEffect } from 'react';
import { Table, Tag, Input, Row, Col, Progress } from 'antd';
import { Search } from 'lucide-react';
import axios from 'axios';

const Inventory = () => {
  const [searchText, setSearchText] = useState('');
  const [dataStore, setDataStore] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/v1/inventory/batches');
        setDataStore(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const columns = [
    { title: 'Mã Lô Hàng', dataIndex: 'batchId', key: 'batchId', render: t => <span className="gradient-text">{t}</span> },
    { title: 'SKU', dataIndex: 'sku', key: 'sku', render: t => <b>{t}</b> },
    { title: 'Tên Sản Phẩm', dataIndex: 'name', key: 'name' },
    { title: 'Số Lượng', dataIndex: 'qty', key: 'qty', render: t => <span style={{color: 'var(--text-main)', fontWeight: 600}}>{t}</span> },
    { title: 'Vị Trí (Bin)', dataIndex: 'binId', key: 'binId' },
    { title: 'Ngày Nhập', dataIndex: 'receivedDate', key: 'receivedDate' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: (status, record) => {
      let displayStatus = record.qty === 0 ? 'Hết Hàng' : status;
      let color = displayStatus === 'Hết Hàng' ? 'var(--text-muted)' : (displayStatus === 'Cận Date' ? 'var(--status-danger)' : (displayStatus === 'Sắp hết' ? 'var(--status-warning)' : 'var(--status-success)'));
      let bg = displayStatus === 'Hết Hàng' ? 'rgba(255, 255, 255, 0.05)' : (displayStatus === 'Cận Date' ? 'rgba(244, 63, 94, 0.1)' : (displayStatus === 'Sắp hết' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)'));
      return (
        <span style={{ color: color, background: bg, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
          <span className="status-dot" style={{background: color}}></span>
          {displayStatus}
        </span>
      );
    }}
  ];

  const data = dataStore.filter(i => (i.batchId || '').toLowerCase().includes(searchText.toLowerCase()) || (i.sku || '').toLowerCase().includes(searchText.toLowerCase()));

  return (
    <div className="animate-fade-in stagger-1">
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>Bản Đồ Kho & Phân Bổ Tồn Kho</h2>
      
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, color: 'var(--text-muted)' }}>Khu Vực A (Điện Tử)</h4>
            <Progress type="dashboard" percent={85} strokeColor="#3b82f6" trailColor="rgba(255,255,255,0.05)" size={120} style={{marginTop: '16px'}} />
          </div>
        </Col>
        <Col span={6}>
          <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, color: 'var(--text-muted)' }}>Khu Vực B (Gia Dụng)</h4>
            <Progress type="dashboard" percent={45} strokeColor="#8b5cf6" trailColor="rgba(255,255,255,0.05)" size={120} style={{marginTop: '16px'}} />
          </div>
        </Col>
        <Col span={6}>
          <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, color: 'var(--text-muted)' }}>Khu Vực C (Đông Lạnh)</h4>
            <Progress type="dashboard" percent={92} strokeColor="#10b981" trailColor="rgba(255,255,255,0.05)" size={120} style={{marginTop: '16px'}} />
          </div>
        </Col>
        <Col span={6}>
          <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, color: 'var(--text-muted)' }}>Khu Vực D (Chờ QC)</h4>
            <Progress type="dashboard" percent={12} strokeColor="#f59e0b" trailColor="rgba(255,255,255,0.05)" size={120} style={{marginTop: '16px'}} />
          </div>
        </Col>
      </Row>

      <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>Chi Tiết Lô Hàng (Dữ Liệu Thật từ Firebase)</h3>
          <Input 
            prefix={<Search size={16} color="var(--text-muted)" />} 
            placeholder="Tìm kiếm theo Batch ID hoặc SKU..." 
            style={{ width: '300px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
            onChange={e => setSearchText(e.target.value)}
          />
        </div>
        <Table columns={columns} dataSource={data} loading={loading} pagination={{ pageSize: 8 }} size="small" />
      </div>
    </div>
  );
};

export default Inventory;
