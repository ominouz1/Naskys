import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages/home.css';

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to Naskys</h1>
          <p>Indulge in the finest handcrafted desserts</p>
          <Link to="/products" className="cta-button">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <h3>🎂 Fresh Desserts</h3>
          <p>Freshly baked daily with premium ingredients</p>
        </div>
        <div className="feature">
          <h3>🚚 Fast Delivery</h3>
          <p>Quick and reliable delivery to your doorstep</p>
        </div>
        <div className="feature">
          <h3>💳 Secure Payments</h3>
          <p>Safe and secure payment options</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
