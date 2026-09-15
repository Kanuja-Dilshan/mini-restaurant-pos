import { useEffect, useState } from 'react';
import api from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, {
        status,
      });

      fetchOrders();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Failed to update order status.'
      );
    }
  };

  const getStatusClass = (status) => {
    if (status === 'completed') return 'completed';
    if (status === 'cancelled') return 'cancelled';
    return '';
  };

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Orders</h2>
          <p>View and manage customer orders.</p>
        </div>
      </div>

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Order List</h3>
            <p>
              {orders.length} order
              {orders.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (

          <div className="orders-list">

            {orders.map((order) => (

              <div className="order-card" key={order.id}>

                <div className="order-main">

                  <div className="order-icon">
                    🧾
                  </div>

                  <div className="order-info">

                    <strong>
                      {order.order_number}
                    </strong>

                    <span>
                      {order.customer?.name ||
                        'Walk-in Customer'}
                    </span>

                    <small>
                      {order.items?.length || 0} item
                      {order.items?.length !== 1
                        ? 's'
                        : ''}
                    </small>

                  </div>

                </div>

                <div className="order-total">

                  <span>Total</span>

                  <strong>
                    Rs.{' '}
                    {Number(order.total).toLocaleString(
                      'en-LK',
                      {
                        minimumFractionDigits: 2,
                      }
                    )}
                  </strong>

                </div>

                <div className="order-status">

                  <span>Status</span>

                  <span
                    className={`status-badge ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>

                </div>

                <div className="order-actions">

                  {order.status === 'pending' && (
                    <>
                      <button
                        className="primary-button"
                        onClick={() =>
                          updateStatus(
                            order.id,
                            'completed'
                          )
                        }
                      >
                        Complete
                      </button>

                      <button
                        className="secondary-button"
                        onClick={() =>
                          updateStatus(
                            order.id,
                            'cancelled'
                          )
                        }
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {order.status === 'completed' && (
                    <span className="order-done">
                      ✓ Completed
                    </span>
                  )}

                  {order.status === 'cancelled' && (
                    <span className="order-done">
                      ✕ Cancelled
                    </span>
                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Orders;