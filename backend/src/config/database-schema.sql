-- ============================================
-- NASKYS DESSERT SHOP DATABASE SCHEMA (Oracle)
-- ============================================

-- Users Table (Customers & Staff)
CREATE TABLE users (
  user_id NUMBER PRIMARY KEY,
  first_name VARCHAR2(50) NOT NULL,
  last_name VARCHAR2(50) NOT NULL,
  email VARCHAR2(100) UNIQUE NOT NULL,
  phone VARCHAR2(20),
  password_hash VARCHAR2(255) NOT NULL,
  role VARCHAR2(20) DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  is_active NUMBER(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Addresses Table
CREATE TABLE user_addresses (
  address_id NUMBER PRIMARY KEY,
  user_id NUMBER NOT NULL,
  address_line1 VARCHAR2(255) NOT NULL,
  address_line2 VARCHAR2(255),
  city VARCHAR2(50) NOT NULL,
  state VARCHAR2(50),
  postal_code VARCHAR2(20),
  country VARCHAR2(50) NOT NULL,
  is_default NUMBER(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Product Categories
CREATE TABLE categories (
  category_id NUMBER PRIMARY KEY,
  name VARCHAR2(100) NOT NULL UNIQUE,
  description VARCHAR2(500),
  image_url VARCHAR2(255),
  is_active NUMBER(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products (Desserts)
CREATE TABLE products (
  product_id NUMBER PRIMARY KEY,
  category_id NUMBER NOT NULL,
  name VARCHAR2(150) NOT NULL,
  description VARCHAR2(1000),
  price NUMBER(10,2) NOT NULL,
  image_url VARCHAR2(255),
  is_available NUMBER(1) DEFAULT 1,
  rating NUMBER(3,2) DEFAULT 0,
  review_count NUMBER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE NO ACTION
);

-- Product Stock/Inventory
CREATE TABLE inventory (
  inventory_id NUMBER PRIMARY KEY,
  product_id NUMBER NOT NULL UNIQUE,
  quantity_in_stock NUMBER DEFAULT 0,
  reorder_level NUMBER DEFAULT 10,
  last_restocked TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Shopping Cart (Session-based)
CREATE TABLE cart_items (
  cart_item_id NUMBER PRIMARY KEY,
  user_id NUMBER NOT NULL,
  product_id NUMBER NOT NULL,
  quantity NUMBER NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE orders (
  order_id NUMBER PRIMARY KEY,
  user_id NUMBER NOT NULL,
  order_number VARCHAR2(50) UNIQUE NOT NULL,
  total_amount NUMBER(12,2) NOT NULL,
  status VARCHAR2(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status VARCHAR2(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method VARCHAR2(50),
  payment_reference VARCHAR2(255),
  delivery_address_id NUMBER,
  special_notes VARCHAR2(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (delivery_address_id) REFERENCES user_addresses(address_id) ON DELETE SET NULL
);

-- Order Items
CREATE TABLE order_items (
  order_item_id NUMBER PRIMARY KEY,
  order_id NUMBER NOT NULL,
  product_id NUMBER NOT NULL,
  quantity NUMBER NOT NULL,
  unit_price NUMBER(10,2) NOT NULL,
  subtotal NUMBER(12,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE NO ACTION
);

-- Payments
CREATE TABLE payments (
  payment_id NUMBER PRIMARY KEY,
  order_id NUMBER NOT NULL,
  amount NUMBER(12,2) NOT NULL,
  currency VARCHAR2(3) DEFAULT 'NGN',
  payment_method VARCHAR2(50) NOT NULL,
  transaction_reference VARCHAR2(255) UNIQUE,
  status VARCHAR2(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  payment_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- Product Reviews & Ratings
CREATE TABLE reviews (
  review_id NUMBER PRIMARY KEY,
  product_id NUMBER NOT NULL,
  user_id NUMBER NOT NULL,
  rating NUMBER(3,2) NOT NULL CHECK (rating >= 0 AND rating <= 5),
  comment VARCHAR2(1000),
  is_verified_purchase NUMBER(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Sales Reports
CREATE TABLE sales_reports (
  report_id NUMBER PRIMARY KEY,
  report_date DATE NOT NULL,
  total_orders NUMBER DEFAULT 0,
  total_revenue NUMBER(12,2) DEFAULT 0,
  total_items_sold NUMBER DEFAULT 0,
  unique_customers NUMBER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Activity Log
CREATE TABLE activity_logs (
  log_id NUMBER PRIMARY KEY,
  user_id NUMBER,
  action VARCHAR2(100) NOT NULL,
  description VARCHAR2(500),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ============================================
-- SEQUENCES for Auto-Increment
-- ============================================
CREATE SEQUENCE users_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE addresses_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE categories_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE products_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE inventory_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE cart_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE orders_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE order_items_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE payments_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE reviews_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE reports_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE logs_seq START WITH 1 INCREMENT BY 1;

-- ============================================
-- INDEXES for Performance
-- ============================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_cart_user ON cart_items(user_id);
CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_payments_order ON payments(order_id);

-- ============================================
-- COMMIT
-- ============================================
COMMIT;
