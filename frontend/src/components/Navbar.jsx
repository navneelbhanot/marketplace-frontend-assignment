import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <nav className="container navbar-inner" aria-label="Main">
        <Link to="/" className="brand">Marketplace</Link>
        {isAuthenticated ? (
          <div className="nav-links">
            <NavLink to="/products" className={linkClass}>Products</NavLink>
            <NavLink to="/orders" className={linkClass}>Orders</NavLink>
            <NavLink to="/profile" className={linkClass}>
              <span className="nav-user">{user.firstName || 'Profile'}</span>
            </NavLink>
            <NavLink to="/cart" className={linkClass} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
              Cart <span className="badge" data-testid="cart-count">{count}</span>
            </NavLink>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        ) : (
          <div className="nav-links">
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
          </div>
        )}
      </nav>
    </header>
  );
}
