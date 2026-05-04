import { useState, useEffect } from 'react'
import axios from 'axios'
import '../styles/StaffDashboard.css'

export default function StaffDashboard({ staff, onLogout }) {
  const [activeTab, setActiveTab] = useState('pos')
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [sales, setSales] = useState([])

  useEffect(() => {
    fetchProducts()
    fetchSales()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products')
      setProducts(response.data || [])
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  const fetchSales = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sales')
      setSales(response.data || [])
    } catch (error) {
      console.error('Failed to fetch sales:', error)
    }
  }

  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.product_id)
    if (existing) {
      setCart(cart.map(item =>
        item.product_id === product.product_id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.product_id !== productId))
    } else {
      setCart(cart.map(item =>
        item.product_id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const processSale = async () => {
    if (cart.length === 0) {
      alert('Cart is empty')
      return
    }

    try {
      await axios.post('http://localhost:5000/api/sales', {
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price
        })),
        total_amount: cartTotal,
        payment_method: 'cash',
        amount_received: cartTotal
      })

      alert('Sale completed successfully!')
      setCart([])
      fetchProducts()
      fetchSales()
    } catch (error) {
      console.error('Error processing sale:', error)
      alert('Failed to process sale')
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🍰 Naskys POS System</h1>
          <p>Welcome, {staff.first_name} ({staff.role})</p>
        </div>
        <button onClick={onLogout} className="logout-btn">Logout</button>
      </header>

      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'pos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pos')}
        >
          💳 Point of Sale
        </button>
        <button
          className={`tab ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          📦 Inventory
        </button>
        <button
          className={`tab ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          📊 Sales
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'pos' && (
          <div className="pos-system">
            <div className="products-grid">
              {products.map(product => (
                <div key={product.product_id} className="product-card">
                  <img src={product.image_url} alt={product.name} onError={(e) => e.target.src = 'https://via.placeholder.com/120'} />
                  <h4>{product.name}</h4>
                  <p className="price">₵{product.price.toFixed(2)}</p>
                  <p className="stock">Stock: {product.quantity_in_stock}</p>
                  <button onClick={() => addToCart(product)} className="add-btn">
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-section">
              <h3>🛒 Cart ({cart.length})</h3>
              <div className="cart-items">
                {cart.length === 0 ? (
                  <p className="empty-cart">Cart is empty</p>
                ) : (
                  cart.map(item => (
                    <div key={item.product_id} className="cart-item">
                      <div className="item-info">
                        <p>{item.name}</p>
                        <p className="item-price">₵{item.price.toFixed(2)}</p>
                      </div>
                      <div className="item-controls">
                        <button onClick={() => updateCartQuantity(item.product_id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(item.product_id, item.quantity + 1)}>+</button>
                      </div>
                      <div className="item-total">₵{(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="payment-section">
                  <h3>Total: ₵{cartTotal.toFixed(2)}</h3>
                  <button onClick={processSale} className="checkout-btn">
                    Complete Sale
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="inventory-section">
            <h2>📦 Inventory</h2>
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.product_id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{product.quantity_in_stock}</td>
                    <td>₵{product.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="sales-section">
            <h2>📊 Recent Sales</h2>
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Sale ID</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.sale_id}>
                    <td>#{sale.sale_id}</td>
                    <td>{new Date(sale.sale_date).toLocaleString()}</td>
                    <td>₵{sale.total_amount.toFixed(2)}</td>
                    <td>{sale.payment_method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
