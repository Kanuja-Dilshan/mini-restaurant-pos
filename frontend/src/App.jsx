import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import Stock from './pages/Stock';
import Orders from './pages/Orders';
import POS from './pages/POS';
import Customers from './pages/Customers';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DashboardLayout from './layouts/DashboardLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Dashboard Area */}
        <Route
          element={<DashboardLayout />}
        >
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />
        </Route>

        {/* Default */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Unknown pages */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
  path="/products"
  element={<Products />}
/>
<Route path="/reports" element={<Reports />} />
  
<Route path="/categories" element={<Categories />} />
<Route path="/customers" element={<Customers />} />
<Route path="/pos" element={<POS />} />
<Route path="/orders" element={<Orders />} />
<Route path="/stock" element={<Stock />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
