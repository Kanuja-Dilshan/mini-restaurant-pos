import { useEffect, useState } from 'react';
import api from '../services/api';

function Reports() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [ordersResponse, productsResponse] =
        await Promise.all([
          api.get('/orders'),
          api.get('/products'),
        ]);

      setOrders(ordersResponse.data.data || []);
      setProducts(productsResponse.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const completedOrders = orders.filter(
    (order) => order.status === 'completed'
  );

  const totalSales = completedOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const totalOrders = orders.length;

  const averageOrder =
    completedOrders.length > 0
      ? totalSales / completedOrders.length
      : 0;

  const lowStock = products.filter(
    (product) =>
      Number(product.stock_quantity) <=
      Number(product.low_stock_threshold)
  );

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-panel">
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Reports</h2>
          <p>View sales and product performance reports.</p>
        </div>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon sales">💰</div>
          <div>
            <span>Total Sales</span>
            <strong>
              Rs. {totalSales.toLocaleString('en-LK', {
                minimumFractionDigits: 2,
              })}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orders">🧾</div>
          <div>
            <span>Total Orders</span>
            <strong>{totalOrders}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon products">📊</div>
          <div>
            <span>Average Order</span>
            <strong>
              Rs. {averageOrder.toLocaleString('en-LK', {
                minimumFractionDigits: 2,
              })}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stock">⚠️</div>
          <div>
            <span>Low Stock</span>
            <strong>{lowStock.length}</strong>
          </div>
        </div>

      </div>

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Sales Report</h3>
            <p>Completed orders</p>
          </div>
        </div>

        {completedOrders.length === 0 ? (
          <p>No completed orders yet.</p>
        ) : (
          <div className="report-list">

            {completedOrders.map((order) => (
              <div className="report-row" key={order.id}>

                <div>
                  <strong>{order.order_number}</strong>
                  <small>
                    {order.customer?.name || 'Walk-in Customer'}
                  </small>
                </div>

                <div>
                  <span>Total</span>
                  <strong>
                    Rs. {Number(order.total).toLocaleString('en-LK', {
                      minimumFractionDigits: 2,
                    })}
                  </strong>
                </div>

                <span className="status-badge completed">
                  Completed
                </span>

              </div>
            ))}

          </div>
        )}

      </div>

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Low Stock Products</h3>
            <p>Products that need restocking</p>
          </div>
        </div>

        {lowStock.length === 0 ? (
          <p>All products have sufficient stock.</p>
        ) : (
         <div className="sales-report-list">

  {completedOrders.map((order) => (
    <div className="sales-report-row" key={order.id}>

      <div className="sales-report-order">
        <strong>{order.order_number}</strong>
        <span>
          {order.customer?.name || 'Walk-in Customer'}
        </span>
      </div>

      <div className="sales-report-total">
        <span>Total</span>
        <strong>
          Rs. {Number(order.total).toLocaleString('en-LK', {
            minimumFractionDigits: 2,
          })}
        </strong>
      </div>

      <div className="sales-report-status">
        <span className="status-badge completed">
          Completed
        </span>
      </div>

    </div>
  ))}

</div>
        )}

      </div>

    </div>
  );
}

export default Reports;