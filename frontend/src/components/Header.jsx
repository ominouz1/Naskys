import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../context/authStore';
import { useCartStore } from '../context/cartStore';
import '../styles/header.css';

function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items } = useCartStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/">🍰 Naskys</Link>
        </div>

        <nav className="nav">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart" className="cart-link">
            Cart ({items.length})
          </Link>

          {isAuthenticated ? (
            <div className="user-menu">
              <span className="username">Hi, {user?.firstName}</span>
              <Link to="/profile">Profile</Link>
              <Link to="/orders">Orders</Link>
              {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login">Login</Link>
              <Link to="/register" className="register-btn">
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          className="menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          ☰
        </button>
      </div>

      {isMenuOpen && (
        <nav className="mobile-menu">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart ({items.length})</Link>
          {isAuthenticated ? (
            <>
              <Link to="/profile">Profile</Link>
              <Link to="/orders">Orders</Link>
              {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

export default Header;
