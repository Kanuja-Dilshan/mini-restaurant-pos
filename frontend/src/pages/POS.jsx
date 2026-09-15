import { useEffect, useState } from 'react';
import api from '../services/api';

function POS() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsResponse, customersResponse] = await Promise.all([
        api.get('/products'),
        api.get('/customers'),
      ]);

      setProducts(productsResponse.data.data || []);
      setCustomers(customersResponse.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    if (product.stock_quantity <= 0) {
      alert('This product is out of stock.');
      return;
    }

    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      if (existing.quantity >= product.stock_quantity) {
        alert('Not enough stock available.');
        return;
      }

      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: 1,
          stock_quantity: product.stock_quantity,
        },
      ]);
    }
  };

  const updateQuantity = (id, quantity) => {
    const product = cart.find((item) => item.id === id);

    if (!product) return;

    if (quantity < 1) {
      removeFromCart(id);
      return;
    }

    if (quantity > product.stock_quantity) {
      alert('Not enough stock available.');
      return;
    }

    setCart(
      cart.map((item) =>
        item.id === id
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const checkout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty.');
      return;
    }

    try {
      await api.post('/orders', {
        customer_id: customerId || null,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        discount: 0,
        tax: 0,
        notes: '',
      });

      alert('Order created successfully!');

      setCart([]);
      setCustomerId('');

      fetchData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Failed to create order.'
      );
    }
  };

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>POS</h2>
          <p>Create a new customer order.</p>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-panel">
          <p>Loading...</p>
        </div>
      ) : (
        <div className="pos-layout">

          {/* Products */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Products</h3>
                <p>Select products to add to cart.</p>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '15px',
              }}
            >
              {products
                .filter((product) => product.is_active)
                .map((product) => (
                  <button
  key={product.id}
  className="pos-product-card"
  onClick={() => addToCart(product)}
  disabled={product.stock_quantity <= 0}
>
                   <div className="pos-product-icon">
  🍔
</div>

                    <span className="pos-product-name">{product.name}</span>
                    <div className="pos-product-price">
  Rs.{' '}
  {Number(product.price).toLocaleString(
    'en-LK',
    { minimumFractionDigits: 2 }
  )}
</div>

                    <span className="pos-product-stock">
  Stock: {product.stock_quantity}
</span>
                  </button>
                ))}
            </div>

          </div>

          {/* Cart */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Cart</h3>
                <p>{cart.length} item types</p>
              </div>
            </div>

            <div className="form-group">
              <label>Customer</label>

              <select
                value={customerId}
                onChange={(event) =>
                  setCustomerId(event.target.value)
                }
              >
                <option value="">Walk-in Customer</option>

                {customers
                  .filter((customer) => customer.is_active)
                  .map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                    </option>
                  ))}
              </select>
            </div>

            {cart.length === 0 ? (
              <p>Cart is empty.</p>
            ) : (
              <div>

                {cart.map((item) => (
                  <div className="pos-cart-item" key={item.id}>
                    <span className="pos-cart-item-name">{item.name}</span>

                   <div className="pos-cart-item-bottom">
                      <span>
                        Rs.{' '}
                        {(
                          item.price *
                          item.quantity
                        ).toLocaleString('en-LK', {
                          minimumFractionDigits: 2,
                        })}
                      </span>

                    <div className="pos-quantity-controls">
  <button
    onClick={() =>
      updateQuantity(item.id, item.quantity - 1)
    }
  >
    −
  </button>

  <span>{item.quantity}</span>

  <button
    onClick={() =>
      updateQuantity(item.id, item.quantity + 1)
    }
  >
    +
  </button>

  <button
    className="pos-remove-button"
    onClick={() => removeFromCart(item.id)}
  >
    ✕
  </button>
</div>
                    
                    </div>
                  </div>
                ))}

                <div className="pos-cart-total">
                  <div className="pos-total-row">
                    <span>Total</span>
                    <span>
                      Rs.{' '}
                      {subtotal.toLocaleString(
                        'en-LK',
                        {
                          minimumFractionDigits: 2,
                        }
                      )}
                    </span>
                  </div>

                  <button
  className="primary-button pos-checkout-button"
  onClick={checkout}
>
                    Checkout
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default POS;