import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../context/cartStore';
import { formatPrice } from '../utils/helpers';
import '../styles/pages/cart.css';

function Cart() {
  const { items, total, removeItem, updateQuantity, clearCart } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Start shopping to add items to your cart</p>
        <Link to="/products" className="continue-shopping-btn">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>

      <div className="cart-container">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.productId} className="cart-item">
              {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
              <div className="item-details">
                <h3>{item.name}</h3>
                <p>{formatPrice(item.price)}</p>
              </div>
              <div className="item-quantity">
                <button
                  onClick={() =>
                    updateQuantity(item.productId, Math.max(1, item.quantity - 1))
                  }
                >
                  -
                </button>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    updateQuantity(item.productId, parseInt(e.target.value))
                  }
                  min="1"
                />
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                >
                  +
                </button>
              </div>
              <div className="item-subtotal">
                {formatPrice(item.price * item.quantity)}
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                className="remove-btn"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery:</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>{formatPrice(total)}</span>
          </div>

          <Link to="/checkout" className="checkout-btn">
            Proceed to Checkout
          </Link>

          <button onClick={clearCart} className="clear-cart-btn">
            Clear Cart
          </button>

          <Link to="/products" className="continue-shopping-link">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
