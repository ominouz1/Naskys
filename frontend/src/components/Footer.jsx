import React from 'react';
import '../styles/footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>About Naskys</h3>
          <p>Your favorite dessert shop delivering happiness one bite at a time.</p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/products">Products</a></li>
            <li><a href="/cart">Cart</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Support</h3>
          <ul>
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#terms">Terms of Service</a></li>
            <li><a href="#contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <p>Email: hello@naskys.com</p>
          <p>Phone: +234 XXX XXX XXXX</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 Naskys Dessert Shop. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
