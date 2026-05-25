import React, { useState, useEffect } from 'react';
import { Table, Modal, Form, Input, InputNumber, notification } from 'antd';
import { Plus } from 'lucide-react';
import axios from 'axios';

const Inbound = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/v1/inbound');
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

  const columns = [
    { title: 'Mã Phiếu', dataIndex: 'id', key: 'id', render: t => <span className="gradient-text">{t}</span> },
    { title: 'Nhà Cung Cấp', dataIndex: 'supplier', key: 'supplier' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Số Lượng', dataIndex: 'qty', key: 'qty' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: s => {
      let color = s === 'COMPLETED' ? 'var(--status-success)' : 'var(--status-warning)';
      let bg = s === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)';
      return (
        <span style={{ color, background: bg, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
          <span className="status-dot" style={{background: color}}></span>{s}
        </span>
      );
    }},
    { title: 'Ngày Nhập', dataIndex: 'date', key: 'date' },
  ];

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const newOrderId = `INB_2026_${String(data.length + 1).padStart(3, '0')}`;
      
      const response = await axios.post('http://localhost:5000/api/v1/inbound/create', {
        orderId: newOrderId,
        supplier: values.supplier,
        sku: values.sku,
        qty: values.qty
      });

      notification.success({ 
        message: <span style={{ color: 'white', fontWeight: 600 }}>Tạo Phiếu Thành Công</span>, 
        description: <span style={{ color: 'rgba(255,255,255,0.85)' }}>Phiếu nhập {newOrderId} đã được tạo. Hàng đang nằm ở khu vực Receiving chờ QA kiểm định.</span>,
        duration: 5,
        style: { background: 'var(--bg-dark)', border: '1px solid var(--accent-primary)', width: '400px' }
      });
      
      fetchData(); // Reload data
      setIsModalOpen(false);
      form.resetFields();
    } catch(err) {
      notification.error({ message: 'Lỗi', description: err.message, style: { background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--status-danger)' } });
    }
  };

  return (
    <div className="animate-fade-in stagger-1">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>Quản Lý Phiếu Nhập Kho (Inbound)</h2>
        <button className="neon-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Tạo Phiếu Nhập
        </button>
      </div>

      <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px' }}>
        <Table columns={columns} dataSource={data} loading={loading} pagination={{ pageSize: 10 }} />
      </div>

      <Modal 
        title={<span style={{color: 'var(--accent-primary)'}}>Tạo Phiếu Nhập Kho Mới</span>} 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        styles={{ content: { background: 'var(--bg-dark)', border: '1px solid var(--glass-border)' }, header: { background: 'transparent' } }}
        okButtonProps={{ className: 'neon-btn' }}
        cancelButtonProps={{ style: { background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)' } }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: '20px' }}>
          <Form.Item name="supplier" label={<span style={{color:'white'}}>Nhà Cung Cấp</span>} rules={[{ required: true, message: 'Vui lòng nhập NCC' }]}>
            <Input style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} />
          </Form.Item>
          <Form.Item name="sku" label={<span style={{color:'white'}}>Mã Sản Phẩm (SKU)</span>} rules={[{ required: true }]}>
            <Input style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} />
          </Form.Item>
          <Form.Item name="qty" label={<span style={{color:'white'}}>Số Lượng Nhập</span>} rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Inbound;
