import React, { useState, useEffect } from 'react';
import { productsAPI } from '../utils/api';
import { useCartStore } from '../context/cartStore';
import { formatPrice } from '../utils/helpers';
import '../styles/pages/products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCartStore();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await productsAPI.getAll();
        setProducts(data.products || []);
      } catch (err) {
        setError(err.error || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const handleAddToCart = (product) => {
    addItem(product, 1);
    alert('Added to cart!');
  };

  if (loading) return <div className="loading">Loading products...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="products-page">
      <h1>Our Desserts</h1>

      <div className="products-grid">
        {products.map((product) => (
          <div key={product.productId} className="product-card">
            {product.imageUrl && (
              <img src={product.imageUrl} alt={product.name} />
            )}
            <div className="product-info">
              <h3>{product.name}</h3>
              <p className="category">{product.categoryName}</p>
              <p className="description">{product.description}</p>
              <div className="product-footer">
                <span className="price">{formatPrice(product.price)}</span>
                <button
                  className="add-to-cart-btn"
                  onClick={() => handleAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
