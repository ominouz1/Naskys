import sqlite3 from 'sqlite3';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'naskys.db');

let db;

export function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Database connection error:', err);
        reject(err);
      } else {
        console.log('✓ SQLite database connected');
        createTables().then(() => {
          resolve();
        }).catch(reject);
      }
    });
  });
}

function createTables() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS staff (
        staff_id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'Cashier',
        is_active INTEGER DEFAULT 1,
        created_date DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS product_categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_name TEXT UNIQUE NOT NULL
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS products (
        product_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        image_url TEXT,
        quantity_in_stock INTEGER DEFAULT 0,
        is_available INTEGER DEFAULT 1,
        created_date DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS sales (
        sale_id INTEGER PRIMARY KEY AUTOINCREMENT,
        staff_id INTEGER,
        total_amount REAL NOT NULL,
        payment_method TEXT DEFAULT 'cash',
        amount_received REAL,
        sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (staff_id) REFERENCES staff(staff_id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS stock_movements (
        movement_id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        quantity_change INTEGER NOT NULL,
        movement_type TEXT,
        staff_id INTEGER,
        notes TEXT,
        movement_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(product_id),
        FOREIGN KEY (staff_id) REFERENCES staff(staff_id)
      )`, (err) => {
        if (err) {
          reject(err);
        } else {
          seedAdminAccounts()
            .then(() => seedCategories())
            .then(() => seedProducts())
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  });
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function seedAdminAccounts() {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM staff', (err, row) => {
      if (err) {
        reject(err);
      } else if (row && row.count === 0) {
        let inserted = 0;
        
        db.run(
          'INSERT INTO staff (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
          ['Nasky', 'Owner', 'nasky@naskys.local', hashPassword('nasky123'), 'Manager'],
          function(err) {
            if (err) {
              console.error('Error inserting Nasky:', err);
            } else {
              console.log('✓ Admin account created: nasky@naskys.local');
              inserted++;
              if (inserted === 2) resolve();
            }
          }
        );

        db.run(
          'INSERT INTO staff (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
          ['DB', 'Manager', 'dbmanager@naskys.local', hashPassword('dbmanager123'), 'Manager'],
          function(err) {
            if (err) {
              console.error('Error inserting DB Manager:', err);
            } else {
              console.log('✓ Admin account created: dbmanager@naskys.local');
              inserted++;
              if (inserted === 2) resolve();
            }
          }
        );
      } else {
        resolve();
      }
    });
  });
}

function seedCategories() {
  return new Promise((resolve, reject) => {
    const categories = ['Cakes', 'Tarts', 'Cookies', 'Brownies', 'Cupcakes'];
    let completed = 0;
    
    categories.forEach(cat => {
      db.run('INSERT OR IGNORE INTO product_categories (category_name) VALUES (?)', [cat], (err) => {
        if (err) console.error('Error inserting category:', err);
        completed++;
        if (completed === categories.length) resolve();
      });
    });
  });
}

function seedProducts() {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
      if (err) {
        reject(err);
      } else if (row && row.count === 0) {
        const products = [
          ['Strawberry Cheesecake', 'Cakes', 45.00, 'Creamy cheesecake with fresh strawberries', 'https://images.unsplash.com/photo-1533134242443-742a28317e80?w=300', 20],
          ['Chocolate Lava Cake', 'Cakes', 35.00, 'Warm chocolate cake with molten center', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300', 15],
          ['Vanilla Sponge', 'Cakes', 30.00, 'Light and fluffy vanilla cake', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300', 18],
          ['Red Velvet Cake', 'Cakes', 40.00, 'Classic red velvet with cream cheese frosting', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300', 12],
          ['Berry Tart', 'Tarts', 28.00, 'Crispy tart with mixed berries', 'https://images.unsplash.com/photo-1535920527894-b400132b933a?w=300', 25],
          ['Lemon Tart', 'Tarts', 26.00, 'Tangy lemon curd tart', 'https://images.unsplash.com/photo-1535920527894-b400132b933a?w=300', 22],
          ['Apple Tart', 'Tarts', 25.00, 'Baked apple tart with cinnamon', 'https://images.unsplash.com/photo-1535920527894-b400132b933a?w=300', 20],
          ['Chocolate Chip Cookies', 'Cookies', 15.00, 'Classic chocolate chip cookies (box of 6)', 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=300', 40],
          ['Croissants', 'Cookies', 18.00, 'Buttery French croissants (box of 3)', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300', 35],
          ['Macarons', 'Cookies', 22.00, 'Assorted French macarons (box of 6)', 'https://images.unsplash.com/photo-1577003833154-a92bbd4e6d2a?w=300', 30],
          ['Dark Chocolate Brownie', 'Brownies', 12.00, 'Rich and fudgy dark chocolate brownie', 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300', 50],
          ['Walnut Brownie', 'Brownies', 14.00, 'Chocolate brownie with walnuts', 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300', 45],
          ['Vanilla Cupcake', 'Cupcakes', 10.00, 'Classic vanilla cupcake with frosting', 'https://images.unsplash.com/photo-1587080692701-c0c96d0f5128?w=300', 60],
          ['Chocolate Cupcake', 'Cupcakes', 11.00, 'Rich chocolate cupcake', 'https://images.unsplash.com/photo-1587080692701-c0c96d0f5128?w=300', 55],
          ['Red Velvet Cupcake', 'Cupcakes', 12.00, 'Red velvet cupcake with cream cheese frosting', 'https://images.unsplash.com/photo-1587080692701-c0c96d0f5128?w=300', 50]
        ];

        let inserted = 0;
        products.forEach(product => {
          db.run(
            'INSERT INTO products (name, category, price, description, image_url, quantity_in_stock) VALUES (?, ?, ?, ?, ?, ?)',
            product,
            (err) => {
              if (err) console.error('Error inserting product:', err);
              inserted++;
              if (inserted === products.length) {
                console.log('✓ Products seeded');
                resolve();
              }
            }
          );
        });
      } else {
        resolve();
      }
    });
  });
}

export function getConnection() {
  return db;
}

export { hashPassword };