import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/dashboard');

      setDashboard(response.data.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      title: "Today's Sales",
      value: `Rs. ${Number(dashboard?.today_sales || 0).toLocaleString('en-LK', {
        minimumFractionDigits: 2,
      })}`,
      icon: '💰',
      className: 'sales',
    },
    {
      title: "Today's Orders",
      value: dashboard?.today_orders ?? 0,
      icon: '🧾',
      className: 'orders',
    },
    {
      title: 'Total Products',
      value: dashboard?.total_products ?? 0,
      icon: '🍔',
      className: 'products',
    },
    {
      title: 'Low Stock Items',
      value: dashboard?.low_stock_items ?? 0,
      icon: '⚠️',
      className: 'stock',
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <h4>Loading dashboard...</h4>
          <p>Please wait while we load your restaurant data.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-panel">
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>

            <h4>Unable to load dashboard</h4>

            <p>{error}</p>

            <button
              className="view-all-button"
              onClick={fetchDashboard}
            >
              Try again →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* Heading */}
      <div className="page-heading">
        <div>
          <h2>Overview</h2>

          <p>
            Welcome back, {user?.name || 'User'}! Here's your restaurant
            overview.
          </p>
        </div>

        <button className="today-badge" onClick={fetchDashboard}>
  📅 Today
</button>
      </div>

      {/* Statistics */}
      <div className="stats-grid">

        {stats.map((stat) => (
          <div
            key={stat.title}
            className={`stat-card ${stat.className}`}
          >
            <div className="stat-card-top">

              <div className="stat-icon">
                {stat.icon}
              </div>

            </div>

            <p className="stat-title">
              {stat.title}
            </p>

            <h3 className="stat-value">
              {stat.value}
            </h3>
          </div>
        ))}

      </div>

      {/* Bottom sections */}
      <div className="dashboard-grid">

        {/* Recent Orders */}
        <div className="dashboard-panel">

          <div className="panel-header">

            <div>
              <h3>Recent Orders</h3>

              <p>
                Latest restaurant orders
              </p>
            </div>

            <button
  className="view-all-button"
  onClick={() => navigate('/orders')}
>
  View all →
</button>

          </div>

          {dashboard?.recent_orders?.length > 0 ? (

            <div className="recent-orders">

              {dashboard.recent_orders.map((order) => (

                <div
                  className="recent-order"
                  key={order.id}
                >

                  <div>
                    <strong>
                      {order.order_number}
                    </strong>

                    <small>
                      {order.customer?.name || 'Walk-in Customer'}
                    </small>
                  </div>

                  <div className="recent-order-right">

                    <strong>
                      Rs. {Number(order.total).toLocaleString('en-LK', {
                        minimumFractionDigits: 2,
                      })}
                    </strong>

                    <span
                      className={`status-badge ${order.status}`}
                    >
                      {order.status}
                    </span>

                  </div>

                </div>

              ))}

            </div>

          ) : (

            <div className="empty-state">

              <div className="empty-icon">
                🧾
              </div>

              <h4>
                No recent orders
              </h4>

              <p>
                Your latest orders will appear here.
              </p>

            </div>

          )}

        </div>

        {/* Quick Actions */}
        <div className="dashboard-panel">

          <div className="panel-header">

            <div>
              <h3>Quick Actions</h3>

              <p>
                Common tasks
              </p>
            </div>

          </div>

          <div className="quick-actions">

           <button
  className="quick-action"
  onClick={() => navigate('/pos')}
>
  <span>🛒</span>

  <div>
    <strong>New Order</strong>
    <small>Create a new POS order</small>
  </div>

  <span>→</span>
</button>

            <button
  className="quick-action"
  onClick={() => navigate('/products')}
>
  <span>🍔</span>

  <div>
    <strong>Add Product</strong>
    <small>Add a new menu item</small>
  </div>

  <span>→</span>
</button>

            <button
  className="quick-action"
  onClick={() => navigate('/stock')}
>
  <span>📦</span>

  <div>
    <strong>Stock Adjustment</strong>
    <small>Update product stock</small>
  </div>

  <span>→</span>
</button>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;