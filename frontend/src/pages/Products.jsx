import { useEffect, useState } from 'react';
import api from '../services/api';

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    category_id: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: 0,
    low_stock_threshold: 5,
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsResponse, categoriesResponse] =
        await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);

      setProducts(productsResponse.data.data || []);
      setCategories(categoriesResponse.data.data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      await api.post('/products', {
        ...form,
        category_id: Number(form.category_id),
        price: Number(form.price),
        cost_price: form.cost_price
          ? Number(form.cost_price)
          : null,
        stock_quantity: Number(form.stock_quantity),
        low_stock_threshold: Number(form.low_stock_threshold),
      });

      setForm({
        name: '',
        category_id: '',
        description: '',
        price: '',
        cost_price: '',
        stock_quantity: 0,
        low_stock_threshold: 5,
        is_active: true,
      });

      setShowForm(false);
      fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        'Failed to create product.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-panel">
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Products</h2>
          <p>Manage your restaurant menu products.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setShowForm(!showForm);
            setError('');
          }}
        >
          {showForm ? 'Close' : '+ Add Product'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {showForm && (
        <div className="dashboard-panel product-form-panel">

          <div className="panel-header">
            <div>
              <h3>Add New Product</h3>
              <p>Create a new restaurant menu product.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="product-form">

            <div className="form-grid">

              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Chicken Burger"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Selling Price</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="900"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Cost Price</label>
                <input
                  type="number"
                  name="cost_price"
                  value={form.cost_price}
                  onChange={handleChange}
                  placeholder="600"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label>Stock Quantity</label>
                <input
                  type="number"
                  name="stock_quantity"
                  value={form.stock_quantity}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label>Low Stock Threshold</label>
                <input
                  type="number"
                  name="low_stock_threshold"
                  value={form.low_stock_threshold}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Product description..."
                rows="3"
              />
            </div>

            <label className="checkbox-group">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
              />
              <span>Active Product</span>
            </label>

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
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Product List</h3>
            <p>
              {products.length} product
              {products.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="product-list">

            {products.map((product) => (
              <div
                className="product-row"
                key={product.id}
              >

                <div className="product-info">

                  <div className="product-icon">
                    🍔
                  </div>

                  <div>
                    <strong>{product.name}</strong>
                    <small>
                      {product.category?.name ||
                        'No category'}
                    </small>
                  </div>

                </div>

                <div className="product-price">
                  Rs.{' '}
                  {Number(product.price).toLocaleString(
                    'en-LK',
                    {
                      minimumFractionDigits: 2,
                    }
                  )}
                </div>

                <div className="product-stock">
                  <span>Stock</span>
                  <strong>
                    {product.stock_quantity}
                  </strong>
                </div>

                <div>
                  <span
                    className={`status-badge ${
                      product.is_active
                        ? 'completed'
                        : 'cancelled'
                    }`}
                  >
                    {product.is_active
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

export default Products;