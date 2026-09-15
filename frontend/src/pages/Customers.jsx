import { useEffect, useState } from 'react';
import api from '../services/api';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    is_active: true,
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await api.post('/customers', form);

      setForm({
        name: '',
        phone: '',
        email: '',
        address: '',
        is_active: true,
      });

      setShowForm(false);
      fetchCustomers();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Failed to create customer.'
      );
    }
  };

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Customers</h2>
          <p>Manage your restaurant customers.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Add Customer
        </button>
      </div>

      {showForm && (
        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <h3>Add New Customer</h3>
              <p>Enter customer details below.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="product-form">

            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Customer name"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="0771234567"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="customer@example.com"
              />
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Customer address"
              />
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                />
                Active Customer
              </label>
            </div>

            <div className="form-actions">

              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
              >
                Save Customer
              </button>

            </div>

          </form>
        </div>
      )}

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Customer List</h3>
            <p>
              {customers.length} customer
              {customers.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p>No customers found.</p>
        ) : (
          <div className="product-list">

            {customers.map((customer) => (
              <div
                className="product-row"
                key={customer.id}
              >

                <div className="product-info">

                  <div className="product-icon">
                    👤
                  </div>

                  <div>
                    <strong>{customer.name}</strong>

                    <small>
                      {customer.phone || 'No phone'}
                    </small>
                  </div>

                </div>

                <div>
                  <span
                    className={`status-badge ${
                      customer.is_active
                        ? 'completed'
                        : 'cancelled'
                    }`}
                  >
                    {customer.is_active
                      ? 'Active'
                      : 'Inactive'}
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

export default Customers;