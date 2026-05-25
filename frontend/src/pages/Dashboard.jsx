import React from 'react';
import { Card, Row, Col, Table, Progress } from 'antd';
import { Line, Doughnut, Radar, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler, RadialLinearScale, BarElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler, RadialLinearScale, BarElement);

const Dashboard = () => {
  // Mock Data for Charts
  const lineChartData = {
    labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    datasets: [
      {
        label: 'Khối Lượng Nhập (kg)',
        data: [1200, 1900, 1500, 2200, 1800, 2500, 2100],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#09090b',
        pointBorderColor: '#3b82f6',
      },
      {
        label: 'Khối Lượng Xuất (kg)',
        data: [1000, 1700, 1400, 2000, 1600, 2400, 1900],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#09090b',
        pointBorderColor: '#8b5cf6',
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#e2e8f0' } } },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
    }
  };

  const doughnutData = {
    labels: ['Đang Sử Dụng', 'Còn Trống'],
    datasets: [{
      data: [75, 25],
      backgroundColor: ['#3b82f6', 'rgba(255,255,255,0.03)'],
      borderColor: ['rgba(255,255,255,0.1)', 'transparent'],
      borderWidth: 1,
      cutout: '75%'
    }]
  };

  const radarData = {
    labels: ['Tốc Độ Nhập', 'Tốc Độ Xuất', 'An Toàn', 'Độ Chính Xác', 'Tối Ưu Không Gian'],
    datasets: [{
      label: 'Hiệu Suất',
      data: [85, 90, 95, 88, 80],
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: '#10b981',
      pointBackgroundColor: '#09090b',
      pointBorderColor: '#10b981',
      borderWidth: 2,
    }]
  };

  const barData = {
    labels: ['Zone A', 'Zone B', 'Zone C', 'Zone D'],
    datasets: [{
      label: 'Khối Lượng Lưu Trữ (kg)',
      data: [35000, 20000, 25000, 5000],
      backgroundColor: 'rgba(139, 92, 246, 0.4)',
      borderColor: '#8b5cf6',
      borderWidth: 1,
    }]
  };

  const tableColumns = [
    { title: 'Mã Đơn Hàng', dataIndex: 'id', key: 'id', render: text => <span style={{fontWeight: 600, color: '#f8fafc'}}>{text}</span> },
    { title: 'Loại Hàng', dataIndex: 'type', key: 'type' },
    { title: 'Trạng Thái', dataIndex: 'status', key: 'status', render: text => (
      <span style={{ 
        color: text === 'PENDING_QC' ? '#f59e0b' : '#10b981',
        background: text === 'PENDING_QC' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
        padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600
      }}>
        <span className="status-dot" style={{background: text === 'PENDING_QC' ? '#f59e0b' : '#10b981'}}></span>
        {text}
      </span>
    )},
    { title: 'Ngày Thực Hiện', dataIndex: 'date', key: 'date' },
  ];

  const tableData = [
    { key: '1', id: 'OUT_2023_001', type: 'Xuất Kho', status: 'PENDING_QC', date: '2026-05-25' },
    { key: '2', id: 'IN_2023_089', type: 'Nhập Kho', status: 'COMPLETED', date: '2026-05-24' },
    { key: '3', id: 'OUT_2023_002', type: 'Xuất Kho', status: 'READY_FOR_DISPATCH', date: '2026-05-24' },
  ];

  return (
    <div className="animate-fade-in stagger-1">
      <Row gutter={[24, 24]}>
        {/* Top KPI Cards */}
        <Col span={8}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '12px' }}>Tổng Sức Chứa Vật Lý</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'white', letterSpacing: '-0.5px' }}>
              85,000 <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>kg</span>
            </div>
            <Progress percent={75} strokeColor={{ '0%': '#3b82f6', '100%': '#8b5cf6' }} trailColor="rgba(255,255,255,0.05)" size="small" />
          </div>
        </Col>
        <Col span={8}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '12px' }}>Đơn Hàng Trong Ngày</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'white', letterSpacing: '-0.5px' }}>
              124 <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>đơn</span>
            </div>
            <div style={{ marginTop: '12px', fontSize: '13px' }}>
               <span style={{ color: 'var(--status-success)' }}>↑ 12.5%</span> <span style={{ color: 'var(--text-muted)' }}>so với hôm qua</span>
            </div>
          </div>
        </Col>
        <Col span={8}>
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500, marginBottom: '12px' }}>Trạng Thái Hệ Thống</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--status-success)' }}>
                <span className="status-dot" style={{background: 'var(--status-success)'}}></span>
                Hoạt Động Tốt
              </div>
            </div>
            <div style={{ width: '70px', height: '70px' }}>
               <Doughnut data={doughnutData} options={{ plugins: { tooltip: { enabled: false } }, maintainAspectRatio: true }} />
            </div>
          </div>
        </Col>

        {/* Charts & Tables */}
        <Col span={12}>
          <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px', height: '360px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 600 }}>Biểu Đồ Lưu Lượng Kho (Tuần)</h3>
            <div style={{ height: '280px' }}>
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px', height: '360px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 600 }}>Hiệu Suất Trạm (Radar)</h3>
            <div style={{ height: '280px', display: 'flex', justifyContent: 'center' }}>
              <Radar data={radarData} options={{ scales: { r: { grid: { color: 'rgba(255,255,255,0.1)' }, angleLines: { color: 'rgba(255,255,255,0.1)' }, pointLabels: { color: 'var(--text-muted)' } } }, plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="glass-panel animate-fade-in stagger-2" style={{ padding: '24px', height: '360px' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 600 }}>Phân Bổ Zone (Bar)</h3>
            <div style={{ height: '280px' }}>
              <Bar data={barData} options={{ maintainAspectRatio: false, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.05)' } } } }} />
            </div>
          </div>
        </Col>
        <Col span={24}>
          <div className="glass-panel animate-fade-in stagger-3" style={{ padding: '24px', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 600 }}>Lệnh Chuyển Gần Đây</h3>
            <Table 
              columns={tableColumns} 
              dataSource={tableData} 
              pagination={false}
              size="small"
            />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
