import React, { useState, useEffect } from 'react';
import { Table, Modal, Form, Input, InputNumber, notification, Switch } from 'antd';
import { Send } from 'lucide-react';
import axios from 'axios';

const Outbound = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/v1/outbound');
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
    { title: 'Mã Phiếu Xuất', dataIndex: 'id', key: 'id', render: t => <span className="gradient-text">{t}</span> },
    { title: 'Khách Hàng', dataIndex: 'customer', key: 'customer' },
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Số Lượng', dataIndex: 'qty', key: 'qty' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: s => {
      let color = s === 'READY_FOR_DISPATCH' ? 'var(--status-success)' : (s === 'CUSTOMS_HOLD' ? 'var(--status-danger)' : 'var(--status-warning)');
      let bg = s === 'READY_FOR_DISPATCH' ? 'rgba(16, 185, 129, 0.1)' : (s === 'CUSTOMS_HOLD' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)');
      return (
        <span style={{ color, background: bg, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
          <span className="status-dot" style={{background: color}}></span>{s}
        </span>
      );
    }},
    { title: 'Ngày Yêu Cầu', dataIndex: 'date', key: 'date' },
  ];

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const newOrderId = `OUT_2026_99${data.length + 1}`;
      
      const response = await axios.post('http://localhost:5000/api/v1/outbound/process', {
        orderId: newOrderId,
        customer: values.customer,
        sku: values.sku,
        qty: values.qty,
        isExport: values.isExport || false,
        date: new Date().toISOString().split('T')[0],
        items: [{ sku: values.sku, requestedQty: values.qty }]
      });

      const plan = response.data.data.extractionPlan[0].plan;
      const planHtml = plan.map(p => `<li>Lấy <span style="color:var(--accent-primary)">${p.qtyToExtract}</span> SP từ Kệ <b>${p.binId}</b> (Lô ${p.batchId})</li>`).join('');

      notification.success({ 
        message: <span style={{ color: 'white', fontWeight: 600 }}>Transaction Thành Công (FIFO)</span>, 
        description: <div style={{ color: 'rgba(255,255,255,0.85)' }} dangerouslySetInnerHTML={{__html: `Hệ thống bốc dỡ:<br/><ul style="padding-left:20px;margin-top:10px">${planHtml}</ul><br/>${values.isExport ? '<b>⚠️ Đơn hàng bị khóa CUSTOMS_HOLD chờ Hải Quan.</b>' : 'Sẵn sàng giao hàng!'}`}} />,
        duration: 10,
        style: { background: 'var(--bg-dark)', border: '1px solid var(--accent-primary)', width: '450px' }
      });
      
      fetchData();
      setIsModalOpen(false);
      form.resetFields();
    } catch (error) {
      notification.error({ 
        message: 'Lỗi Transaction CSDL', 
        description: error.response?.data?.message || error.message,
        style: { background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--status-danger)' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in stagger-1">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>Quản Lý Phiếu Xuất Kho & FIFO Engine</h2>
        <button className="neon-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setIsModalOpen(true)}>
          <Send size={16} /> Tạo Lệnh Xuất Kho
        </button>
      </div>

      <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px' }}>
        <Table columns={columns} dataSource={data} loading={loading} pagination={{ pageSize: 10 }} />
      </div>

      <Modal 
        title={<span style={{color: 'white'}}>Tạo Lệnh Xuất Kho (Trigger Transaction)</span>} 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={loading}
        styles={{ content: { background: 'var(--bg-dark)', border: '1px solid var(--glass-border)' }, header: { background: 'transparent' } }}
        okButtonProps={{ className: 'neon-btn' }}
        cancelButtonProps={{ style: { background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)' } }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: '20px' }}>
          <Form.Item name="customer" label={<span style={{color:'white'}}>Khách Hàng / Điểm Đến</span>} rules={[{ required: true }]}>
            <Input style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} />
          </Form.Item>
          <Form.Item name="sku" label={<span style={{color:'white'}}>Mã Sản Phẩm (SKU)</span>} rules={[{ required: true }]}>
            <Input style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} placeholder="Khớp với SKU trong Database" />
          </Form.Item>
          <Form.Item name="qty" label={<span style={{color:'white'}}>Số Lượng Cần Xuất</span>} rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }} />
          </Form.Item>
          <Form.Item name="isExport" valuePropName="checked" label={<span style={{color:'white'}}>Hàng Xuất Khẩu (Cần Hải Quan)</span>}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Outbound;
