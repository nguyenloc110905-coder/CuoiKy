import React, { useState, useEffect } from 'react';
import { Table, Button, notification } from 'antd';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import axios from 'axios';

const QA = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/v1/qa/pending');
      setData(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (record) => {
    try {
        const res = await axios.post('http://localhost:5000/api/v1/qa/approve', {
            orderId: record.orderId,
            sku: record.sku,
            qty: record.qty
        });
        
        const plan = res.data.data.putAwayPlan[0].plan;
        const planHtml = plan.map(p => `<li>Cất <b>${p.allocatedQty}</b> SP vào Kệ <span style="color:var(--accent-primary)">${p.binId}</span></li>`).join('');

        notification.success({ 
            message: <span style={{ color: 'white', fontWeight: 600 }}>QA Passed - Đã Cất Kho</span>, 
            description: <div style={{ color: 'rgba(255, 255, 255, 0.85)' }} dangerouslySetInnerHTML={{__html: `Lô hàng đạt chuẩn.<br/>Hệ thống AI đã tự động cất kho:<br/><ul style="padding-left:20px;margin-top:10px;color:rgba(255,255,255,0.85)">${planHtml}</ul>`}} />, 
            style: { background: 'var(--bg-dark)', border: '1px solid var(--status-success)', width: '450px' },
            duration: 10
        });
        fetchData();
    } catch (err) {
        notification.error({ message: 'Lỗi', description: err.message });
    }
  };

  const handleReject = async (record) => {
    try {
        await axios.post('http://localhost:5000/api/v1/qa/reject', { orderId: record.orderId });
        notification.error({ 
            message: <span style={{ color: 'white', fontWeight: 600 }}>QA Failed</span>, 
            description: <span style={{ color: 'rgba(255,255,255,0.85)' }}>Phiếu nhập {record.orderId} bị từ chối, chuyển vào khu vực phế phẩm.</span>, 
            style: { background: 'var(--bg-dark)', border: '1px solid var(--status-danger)' } 
        });
        fetchData();
    } catch(err) {
         notification.error({ message: 'Lỗi', description: err.message });
    }
  };

  const columns = [
    { title: 'Mã Phiếu Nhập', dataIndex: 'orderId', key: 'orderId', render: t => <span className="gradient-text">{t}</span> },
    { title: 'Nhà Cung Cấp', dataIndex: 'supplier', key: 'supplier' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku', render: t => <span style={{fontWeight: 600}}>{t}</span> },
    { title: 'Số Lượng', dataIndex: 'qty', key: 'qty' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: s => (
        <span style={{ color: 'var(--status-warning)', background: 'rgba(245, 158, 11, 0.1)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
          <span className="status-dot" style={{background: 'var(--status-warning)'}}></span>{s}
        </span>
    ) },
    { title: 'Thao Tác', key: 'action', render: (_, record) => (
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button type="primary" style={{ background: 'var(--status-success)', borderColor: 'var(--status-success)' }} onClick={() => handleApprove(record)} icon={<ShieldCheck size={16} />}>Đạt Yêu Cầu</Button>
        <Button type="primary" danger onClick={() => handleReject(record)} icon={<ShieldAlert size={16} />}>Lỗi Ngoại Quan</Button>
      </div>
    )}
  ];

  return (
    <div className="animate-fade-in stagger-1">
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>Phân Hệ Kiểm Định Chất Lượng (QA/QC)</h2>
      <div className="glass-panel" style={{ padding: '24px' }}>
        <Table columns={columns} dataSource={data} loading={loading} pagination={{pageSize: 10}} />
      </div>
    </div>
  );
};
export default QA;
