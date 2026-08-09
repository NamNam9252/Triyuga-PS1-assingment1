import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import {
  FiShoppingCart,
  FiSun,
  FiMoon,
  FiLogIn,
  FiLogOut,
  FiUser,
  FiShoppingBag,
} from 'react-icons/fi';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/products" className="navbar-logo">
          <FiShoppingBag className="logo-icon" />
          <span>ShopVault</span>
        </Link>

        {/* Nav Links */}
        <div className="navbar-links">
          <Link to="/products" className="nav-link">
            Products
          </Link>

          {/* Theme Toggle */}
          <button
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          {/* Cart */}
          <Link to="/cart" className="icon-btn cart-btn" aria-label="Cart">
            <FiShoppingCart />
            {totalQuantity > 0 && (
              <span className="cart-badge">{totalQuantity}</span>
            )}
          </Link>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="user-menu">
              <span className="user-greeting">
                <FiUser />
                {user?.name}
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                <FiLogOut />
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary-sm">
              <FiLogIn />
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
