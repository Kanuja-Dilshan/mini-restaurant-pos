import { useEffect, useState } from 'react';
import api from '../services/api';

function Stock() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    product_id: '',
    type: 'in',
    quantity: '',
    reference: '',
    notes: '',
  });

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const [productsResponse, movementsResponse] =
        await Promise.all([
          api.get('/products'),
          api.get('/stock/movements'),
        ]);

      setProducts(productsResponse.data.data || []);
      setMovements(movementsResponse.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await api.post('/stock/adjust', {
        product_id: Number(form.product_id),
        type: form.type,
        quantity: Number(form.quantity),
        reference: form.reference || null,
        notes: form.notes || null,
      });

      setForm({
        product_id: '',
        type: 'in',
        quantity: '',
        reference: '',
        notes: '',
      });

      setShowForm(false);
      await fetchStock();

      alert('Stock updated successfully.');
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Failed to update stock.'
      );
    }
  };

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Stock Management</h2>
          <p>Monitor product stock and stock movements.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
        >
          + Stock Adjustment
        </button>
      </div>

      {showForm && (
        <div className="dashboard-panel stock-form-panel">

          <div className="panel-header">
            <div>
              <h3>Stock Adjustment</h3>
              <p>Update product stock.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="stock-form">

            <div className="form-group">
              <label>Product</label>

              <select
                name="product_id"
                value={form.product_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Product</option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name} — Stock: {product.stock_quantity}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Type</label>

              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                required
              >
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>

            <div className="form-group">
              <label>Quantity</label>

              <input
                type="number"
                name="quantity"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Reference</label>

              <input
                type="text"
                name="reference"
                value={form.reference}
                onChange={handleChange}
                placeholder="e.g. PURCHASE-002"
              />
            </div>

            <div className="form-group">
              <label>Notes</label>

              <input
                type="text"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Optional notes"
              />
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
                Update Stock
              </button>
            </div>

          </form>
        </div>
      )}

      {loading ? (
        <div className="dashboard-panel">
          <p>Loading stock...</p>
        </div>
      ) : (
        <>
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Current Stock</h3>
                <p>{products.length} products</p>
              </div>
            </div>

            <div className="stock-list">

              {products.map((product) => {
                const isLow =
                  Number(product.stock_quantity) <=
                  Number(product.low_stock_threshold);

                return (
                  <div
                    className="stock-row"
                    key={product.id}
                  >
                    <div className="stock-product">

                      <div className="product-icon">
                        📦
                      </div>

                      <div>
                        <strong>{product.name}</strong>

                        <small>
                          {product.category?.name ||
                            'No category'}
                        </small>
                      </div>

                    </div>

                    <div className="stock-quantity">
                      <span>Quantity</span>
                      <strong>
                        {product.stock_quantity}
                      </strong>
                    </div>

                    <div>
                      <span
                        className={`status-badge ${
                          isLow
                            ? 'cancelled'
                            : 'completed'
                        }`}
                      >
                        {isLow
                          ? 'Low Stock'
                          : 'In Stock'}
                      </span>
                    </div>

                  </div>
                );
              })}

            </div>
          </div>

          <div className="dashboard-panel stock-movements-panel">

            <div className="panel-header">
              <div>
                <h3>Recent Stock Movements</h3>
                <p>Latest stock changes</p>
              </div>
            </div>

            <div className="stock-list">

              {movements.slice(0, 10).map((movement) => (

                <div
                  className="stock-row"
                  key={movement.id}
                >

                  <div className="stock-product">

                    <div className="product-icon">
                      {movement.type === 'in'
                        ? '⬆️'
                        : '⬇️'}
                    </div>

                    <div>
                      <strong>
                        {movement.product?.name ||
                          'Product'}
                      </strong>

                      <small>
                        {movement.reference ||
                          'Stock adjustment'}
                      </small>
                    </div>

                  </div>

                  <div className="stock-quantity">

                    <span>Quantity</span>

                    <strong>
                      {movement.type === 'in'
                        ? `+${movement.quantity}`
                        : `-${movement.quantity}`}
                    </strong>

                  </div>

                  <div>
  <span className={`stock-type ${movement.type}`}>
    {movement.type === 'in' ? 'IN' : 'OUT'}
  </span>
</div>

                </div>

              ))}

            </div>
          </div>
        </>
      )}

    </div>
  );
}

export default Stock;