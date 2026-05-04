import express from 'express';
import cors from 'cors';
import { initializeDatabase, getConnection, hashPassword } from './db-sqlite.js';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
await initializeDatabase();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Naskys API is running' });
});

// Get all products
app.get('/api/products', (req, res) => {
  const db = getConnection();
  db.all('SELECT * FROM products WHERE is_available = 1', (err, rows) => {
    if (err) {
      console.error('Error fetching products:', err);
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows || []);
    }
  });
});

// Get product categories
app.get('/api/products/categories', (req, res) => {
  const db = getConnection();
  db.all('SELECT DISTINCT category FROM products', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows.map(r => r.category) || []);
    }
  });
});

// Staff login
app.post('/api/auth/staff/login', (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt:', email);
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    
    const db = getConnection();
    const passwordHash = hashPassword(password);
    
    console.log('Attempting login for:', email);
    
    db.get(
      'SELECT * FROM staff WHERE email = ? AND password_hash = ?',
      [email, passwordHash],
      (err, row) => {
        if (err) {
          console.error('Database error:', err);
          res.status(500).json({ error: err.message });
        } else if (row) {
          console.log('✓ Login successful:', email);
          res.json({
            staff_id: row.staff_id,
            first_name: row.first_name,
            last_name: row.last_name,
            email: row.email,
            role: row.role
          });
        } else {
          console.log('✗ Invalid credentials for:', email);
          res.status(401).json({ message: 'Invalid credentials' });
        }
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all staff
app.get('/api/auth/staff', (req, res) => {
  const db = getConnection();
  db.all('SELECT staff_id, first_name, last_name, email, role FROM staff', (err, rows) => {
    if (err) {
      console.error('Error fetching staff:', err);
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows || []);
    }
  });
});

// Create sale
app.post('/api/sales', (req, res) => {
  const { items, total_amount, payment_method, amount_received } = req.body;
  
  if (!items || !total_amount) {
    return res.status(400).json({ message: 'Items and total_amount required' });
  }

  const db = getConnection();
  
  db.run(
    'INSERT INTO sales (total_amount, payment_method, amount_received) VALUES (?, ?, ?)',
    [total_amount, payment_method || 'cash', amount_received || total_amount],
    function(err) {
      if (err) {
        console.error('Error creating sale:', err);
        res.status(500).json({ error: err.message });
      } else {
        const saleId = this.lastID;
        
        items.forEach(item => {
          db.run(
            'UPDATE products SET quantity_in_stock = quantity_in_stock - ? WHERE product_id = ?',
            [item.quantity, item.product_id],
            (err) => {
              if (err) console.error('Error updating stock:', err);
            }
          );
        });
        
        console.log('✓ Sale created:', saleId);
        res.json({
          sale_id: saleId,
          total_amount,
          payment_method: payment_method || 'cash',
          sale_date: new Date().toISOString()
        });
      }
    }
  );
});

// Get sales
app.get('/api/sales', (req, res) => {
  const db = getConnection();
  db.all('SELECT * FROM sales ORDER BY sale_date DESC LIMIT 100', (err, rows) => {
    if (err) {
      console.error('Error fetching sales:', err);
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows || []);
    }
  });
});

// Add stock
app.post('/api/stock/add', (req, res) => {
  const { product_id, quantity, notes } = req.body;
  
  if (!product_id || !quantity) {
    return res.status(400).json({ message: 'product_id and quantity required' });
  }

  const db = getConnection();
  
  db.run(
    'UPDATE products SET quantity_in_stock = quantity_in_stock + ? WHERE product_id = ?',
    [quantity, product_id],
    function(err) {
      if (err) {
        console.error('Error adding stock:', err);
        res.status(500).json({ error: err.message });
      } else {
        db.run(
          'INSERT INTO stock_movements (product_id, quantity_change, movement_type, notes) VALUES (?, ?, ?, ?)',
          [product_id, quantity, 'ADD', notes || ''],
          (err) => {
            if (err) console.error('Error logging stock movement:', err);
          }
        );
        
        console.log('✓ Stock added for product:', product_id);
        res.json({ success: true, message: 'Stock added successfully' });
      }
    }
  );
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ API Health: http://localhost:${PORT}/api/health`);
});