import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'POS', path: '/pos', icon: '🛒' },
    { label: 'Products', path: '/products', icon: '🍔' },
    { label: 'Categories', path: '/categories', icon: '📂' },
    { label: 'Customers', path: '/customers', icon: '👥' },
    { label: 'Orders', path: '/orders', icon: '🧾' },
    { label: 'Stock', path: '/stock', icon: '📦' },
    { label: 'Reports', path: '/reports', icon: '📈' },
  ];

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="sidebar-logo">🍽️</div>

          <div>
            <h2>Restaurant POS</h2>
            <span>Management System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p className="menu-title">MAIN MENU</p>

          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="user-card">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="user-info">
              <strong>{user?.name || 'User'}</strong>
              <span>{user?.role || 'Cashier'}</span>
            </div>
          </div>

          <button
  className="logout-button"
  onClick={async () => {
    await logout();
    navigate('/login', { replace: true });
  }}
>
            <span>🚪</span>
            Logout
          </button>

        </div>

      </aside>

      <main className="dashboard-main">

        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="topbar-user">
            <div className="topbar-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div>
              <strong>{user?.name || 'User'}</strong>
              <span>{user?.role || 'Cashier'}</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>

      </main>

    </div>
  );
}

export default DashboardLayout;