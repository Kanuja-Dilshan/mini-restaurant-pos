import { useEffect, useState } from 'react';
import api from '../services/api';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    is_active: true,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data || []);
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
      await api.post('/categories', form);

      setForm({
        name: '',
        description: '',
        is_active: true,
      });

      setShowForm(false);
      fetchCategories();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Failed to create category.'
      );
    }
  };

  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h2>Categories</h2>
          <p>Manage your product categories.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Add Category
        </button>
      </div>

      {showForm && (
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Add New Category</h3>
              <p>Enter category details below.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="product-form">

            <div className="form-group">
              <label>Category Name</label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Beverages"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Category description"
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
                Active Category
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
                Save Category
              </button>

            </div>

          </form>
        </div>
      )}

      <div className="dashboard-panel">

        <div className="panel-header">
          <div>
            <h3>Category List</h3>
            <p>
              {categories.length} categor
              {categories.length !== 1 ? 'ies' : 'y'} available
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories found.</p>
        ) : (
          <div className="product-list">

            {categories.map((category) => (
              <div
                className="product-row"
                key={category.id}
              >

                <div className="product-info">

                  <div className="product-icon">
                    📂
                  </div>

                  <div>
                    <strong>{category.name}</strong>

                    <small>
                      {category.description || 'No description'}
                    </small>
                  </div>

                </div>

                <div>
                  <span className="status-badge completed">
                    {category.is_active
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

export default Categories;