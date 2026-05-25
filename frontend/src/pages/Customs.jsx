import React, { useState, useEffect } from 'react';
import { Table, Button, notification } from 'antd';
import { FileCheck } from 'lucide-react';
import axios from 'axios';

const Customs = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/v1/customs');
        setData(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApprove = async (record) => {
    try {
        await axios.post('http://localhost:5000/api/v1/customs/approve', { orderId: record.orderId });
        notification.success({ 
            message: <span style={{ color: 'white', fontWeight: 600 }}>Đã Thông Quan</span>, 
            description: <span style={{ color: 'rgba(255,255,255,0.85)' }}>Đơn hàng {record.orderId} hợp lệ, gỡ Hold và sẵn sàng giao hàng.</span>, 
            style: { background: 'var(--bg-dark)', border: '1px solid var(--accent-primary)' } 
        });
        setData(data.filter(d => d.key !== record.key));
    } catch(err) {
        notification.error({ message: 'Lỗi', description: err.message });
    }
  };

  const columns = [
    { title: 'Mã Đơn Hàng', dataIndex: 'orderId', key: 'orderId', render: t => <span style={{fontWeight: 600}}>{t}</span> },
    { title: 'Khách Hàng', dataIndex: 'customer', key: 'customer' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Thuế Dự Kiến', key: 'taxAmount', render: () => '10% (VAT)' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: s => (
        <span style={{ color: 'var(--status-danger)', background: 'rgba(244, 63, 94, 0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
          <span className="status-dot" style={{background: 'var(--status-danger)'}}></span>{s}
        </span>
    ) },
    { title: 'Quyết Định', key: 'action', render: (_, record) => (
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button type="primary" style={{ background: 'var(--accent-gradient)', border: 'none' }} onClick={() => handleApprove(record)} icon={<FileCheck size={16} />}>Duyệt Thông Quan</Button>
      </div>
    )}
  ];

  return (
    <div className="animate-fade-in stagger-1">
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>Thủ Tục Hải Quan Xuất Nhập Khẩu</h2>
      <div className="glass-panel" style={{ padding: '24px' }}>
        <Table columns={columns} dataSource={data} loading={loading} pagination={{pageSize: 10}} />
      </div>
    </div>
  );
};
export default Customs;
