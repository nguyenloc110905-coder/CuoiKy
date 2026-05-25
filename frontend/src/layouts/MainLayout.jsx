import React from 'react';
import { Layout, Menu, Avatar, Dropdown } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  PackageSearch,
  UserCircle,
  Bell,
  ShieldCheck,
  PlaneTakeoff
} from 'lucide-react';

const { Header, Sider, Content } = Layout;

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Bảng Điều Khiển' },
    { key: '/inbound', icon: <ArrowDownToLine size={20} />, label: 'Nhập Kho' },
    { key: '/outbound', icon: <ArrowUpFromLine size={20} />, label: 'Xuất Kho' },
    { key: '/inventory', icon: <PackageSearch size={20} />, label: 'Tồn Kho' },
    { key: '/qa', icon: <ShieldCheck size={20} />, label: 'Kiểm Định QA/QC' },
    { key: '/customs', icon: <PlaneTakeoff size={20} />, label: 'Hải Quan' },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent' }}>
      {/* SIDEBAR GLASSMORPHISM */}
      <Sider 
        width={260} 
        className="glass-panel" 
        style={{ margin: '16px 0 16px 16px', borderRadius: '16px' }}
      >
        <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid var(--glass-border)' }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: '20px', letterSpacing: '0.5px' }}>
            NEXUS<span className="gradient-text">LOGIS</span>
          </h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ marginTop: '16px', borderRight: 0 }}
        />
      </Sider>

      <Layout style={{ background: 'transparent' }}>
        {/* HEADER GLASSMORPHISM */}
        <Header 
          className="glass-header"
          style={{ 
            margin: '16px 16px 0 16px', 
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: '70px'
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 600 }}>
            <span style={{ color: 'var(--text-muted)' }}>Warehouse / </span>
            <span style={{ color: 'var(--text-main)' }}>
              {menuItems.find(i => i.key === location.pathname)?.label || 'Bảng Điều Khiển'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ position: 'relative', cursor: 'pointer' }}>
              <Bell size={20} color="var(--text-muted)" />
              <div style={{ 
                position: 'absolute', top: -2, right: -2, 
                width: 8, height: 8, background: 'var(--status-danger)', 
                borderRadius: '50%', border: '2px solid var(--bg-dark)' 
              }}></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', paddingLeft: '16px', borderLeft: '1px solid var(--glass-border)' }}>
              <Avatar style={{ background: 'var(--accent-gradient)' }} icon={<UserCircle size={18} />} size={32} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', lineHeight: '1' }}>Quản Trị Viên</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>System Admin</div>
              </div>
            </div>
          </div>
        </Header>

        {/* CONTENT AREA */}
        <Content style={{ padding: '24px', overflowY: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
