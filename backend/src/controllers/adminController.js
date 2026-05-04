import { executeQuery } from '../config/database.js';

// Dashboard overview
export const getDashboard = async (req, res) => {
  try {
    // Total revenue
    const revenueQuery = `
      SELECT SUM(total_amount) as total_revenue
      FROM orders
      WHERE payment_status = 'completed'
    `;

    // Total orders
    const ordersQuery = `
      SELECT COUNT(*) as total_orders
      FROM orders
    `;

    // Total customers
    const customersQuery = `
      SELECT COUNT(*) as total_customers
      FROM users
      WHERE role = 'customer'
    `;

    // Total products
    const productsQuery = `
      SELECT COUNT(*) as total_products
      FROM products
    `;

    const [revenue, orders, customers, products] = await Promise.all([
      executeQuery(revenueQuery),
      executeQuery(ordersQuery),
      executeQuery(customersQuery),
      executeQuery(productsQuery),
    ]);

    res.json({
      totalRevenue: revenue.rows?.[0]?.TOTAL_REVENUE || 0,
      totalOrders: orders.rows?.[0]?.TOTAL_ORDERS || 0,
      totalCustomers: customers.rows?.[0]?.TOTAL_CUSTOMERS || 0,
      totalProducts: products.rows?.[0]?.TOTAL_PRODUCTS || 0,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

// Get all products (Admin)
export const getAllProducts = async (req, res) => {
  try {
    const query = `
      SELECT p.*, c.name as category_name, i.quantity_in_stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      ORDER BY p.created_at DESC
    `;

    const result = await executeQuery(query);

    const products = result.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      name: row.NAME,
      categoryName: row.CATEGORY_NAME,
      price: parseFloat(row.PRICE),
      quantityInStock: row.QUANTITY_IN_STOCK,
      isAvailable: row.IS_AVAILABLE === 1,
    })) || [];

    res.json({ products });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Create product (Admin)
export const createProduct = async (req, res) => {
  try {
    const { name, description, categoryId, price, imageUrl } = req.body;

    const query = `
      INSERT INTO products (product_id, category_id, name, description, price, image_url)
      VALUES (products_seq.NEXTVAL, :categoryId, :name, :description, :price, :imageUrl)
      RETURNING product_id INTO :productId
    `;

    const result = await executeQuery(query, {
      categoryId,
      name,
      description,
      price,
      imageUrl,
    });

    res.status(201).json({ message: 'Product created', productId: result.outBinds?.productId?.[0] });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Update product (Admin)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, imageUrl, isAvailable } = req.body;

    const query = `
      UPDATE products
      SET name = COALESCE(:name, name),
          price = COALESCE(:price, price),
          image_url = COALESCE(:imageUrl, image_url),
          is_available = COALESCE(:isAvailable, is_available),
          updated_at = CURRENT_TIMESTAMP
      WHERE product_id = :id
    `;

    await executeQuery(query, { name, price, imageUrl, isAvailable, id });

    res.json({ message: 'Product updated' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// Delete product (Admin)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const query = 'DELETE FROM products WHERE product_id = :id';
    await executeQuery(query, { id });

    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// Get all categories
export const getAllCategories = async (req, res) => {
  try {
    const query = 'SELECT * FROM categories ORDER BY name';
    const result = await executeQuery(query);

    const categories = result.rows?.map(row => ({
      categoryId: row.CATEGORY_ID,
      name: row.NAME,
      description: row.DESCRIPTION,
      imageUrl: row.IMAGE_URL,
      isActive: row.IS_ACTIVE === 1,
    })) || [];

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// Create category
export const createCategory = async (req, res) => {
  try {
    const { name, description, imageUrl } = req.body;

    const query = `
      INSERT INTO categories (category_id, name, description, image_url)
      VALUES (categories_seq.NEXTVAL, :name, :description, :imageUrl)
      RETURNING category_id INTO :categoryId
    `;

    const result = await executeQuery(query, { name, description, imageUrl });

    res.status(201).json({ message: 'Category created', categoryId: result.outBinds?.categoryId?.[0] });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// Update category
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, imageUrl } = req.body;

    const query = `
      UPDATE categories
      SET name = COALESCE(:name, name),
          description = COALESCE(:description, description),
          image_url = COALESCE(:imageUrl, image_url)
      WHERE category_id = :id
    `;

    await executeQuery(query, { name, description, imageUrl, id });

    res.json({ message: 'Category updated' });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const query = 'DELETE FROM categories WHERE category_id = :id';
    await executeQuery(query, { id });

    res.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// Get inventory
export const getInventory = async (req, res) => {
  try {
    const query = `
      SELECT i.*, p.name, p.price
      FROM inventory i
      JOIN products p ON i.product_id = p.product_id
      ORDER BY p.name
    `;

    const result = await executeQuery(query);

    const inventory = result.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      productName: row.NAME,
      quantityInStock: row.QUANTITY_IN_STOCK,
      reorderLevel: row.REORDER_LEVEL,
      lastRestocked: row.LAST_RESTOCKED,
      price: parseFloat(row.PRICE),
    })) || [];

    res.json({ inventory });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

// Update inventory
export const updateInventory = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantityInStock, reorderLevel } = req.body;

    const query = `
      UPDATE inventory
      SET quantity_in_stock = COALESCE(:quantityInStock, quantity_in_stock),
          reorder_level = COALESCE(:reorderLevel, reorder_level),
          last_restocked = CURRENT_TIMESTAMP
      WHERE product_id = :productId
    `;

    await executeQuery(query, { quantityInStock, reorderLevel, productId });

    res.json({ message: 'Inventory updated' });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ error: 'Failed to update inventory' });
  }
};

// Get all orders (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const query = `
      SELECT o.*, u.first_name, u.last_name, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      ORDER BY o.created_at DESC
    `;

    const result = await executeQuery(query);

    const orders = result.rows?.map(row => ({
      orderId: row.ORDER_ID,
      orderNumber: row.ORDER_NUMBER,
      customerName: `${row.FIRST_NAME} ${row.LAST_NAME}`,
      customerEmail: row.EMAIL,
      totalAmount: parseFloat(row.TOTAL_AMOUNT),
      status: row.STATUS,
      paymentStatus: row.PAYMENT_STATUS,
      createdAt: row.CREATED_AT,
    })) || [];

    res.json({ orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const query = `
      UPDATE orders
      SET status = :status, updated_at = CURRENT_TIMESTAMP
      WHERE order_id = :id
    `;

    await executeQuery(query, { status, id });

    res.json({ message: 'Order status updated' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

// Sales report
export const getSalesReport = async (req, res) => {
  try {
    const query = `
      SELECT TRUNC(created_at) as report_date,
             COUNT(*) as total_orders,
             SUM(total_amount) as total_revenue,
             COUNT(DISTINCT user_id) as unique_customers
      FROM orders
      WHERE payment_status = 'completed'
      GROUP BY TRUNC(created_at)
      ORDER BY report_date DESC
    `;

    const result = await executeQuery(query);

    const report = result.rows?.map(row => ({
      date: row.REPORT_DATE,
      totalOrders: row.TOTAL_ORDERS,
      totalRevenue: parseFloat(row.TOTAL_REVENUE),
      uniqueCustomers: row.UNIQUE_CUSTOMERS,
    })) || [];

    res.json({ report });
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({ error: 'Failed to fetch sales report' });
  }
};

// Product report
export const getProductReport = async (req, res) => {
  try {
    const query = `
      SELECT p.product_id, p.name, COUNT(oi.order_item_id) as times_ordered,
             SUM(oi.quantity) as total_quantity_sold, p.price
      FROM products p
      LEFT JOIN order_items oi ON p.product_id = oi.product_id
      GROUP BY p.product_id, p.name, p.price
      ORDER BY times_ordered DESC
    `;

    const result = await executeQuery(query);

    const report = result.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      productName: row.NAME,
      timesOrdered: row.TIMES_ORDERED || 0,
      totalQuantitySold: row.TOTAL_QUANTITY_SOLD || 0,
      price: parseFloat(row.PRICE),
    })) || [];

    res.json({ report });
  } catch (error) {
    console.error('Product report error:', error);
    res.status(500).json({ error: 'Failed to fetch product report' });
  }
};

// Revenue report
export const getRevenueReport = async (req, res) => {
  try {
    const query = `
      SELECT SUM(total_amount) as total_revenue,
             AVG(total_amount) as average_order_value,
             COUNT(*) as total_transactions
      FROM orders
      WHERE payment_status = 'completed'
    `;

    const result = await executeQuery(query);
    const data = result.rows?.[0] || {};

    res.json({
      totalRevenue: parseFloat(data.TOTAL_REVENUE || 0),
      averageOrderValue: parseFloat(data.AVERAGE_ORDER_VALUE || 0),
      totalTransactions: data.TOTAL_TRANSACTIONS || 0,
    });
  } catch (error) {
    console.error('Revenue report error:', error);
    res.status(500).json({ error: 'Failed to fetch revenue report' });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const query = `
      SELECT user_id, first_name, last_name, email, role, is_active, created_at
      FROM users
      ORDER BY created_at DESC
    `;

    const result = await executeQuery(query);

    const users = result.rows?.map(row => ({
      userId: row.USER_ID,
      firstName: row.FIRST_NAME,
      lastName: row.LAST_NAME,
      email: row.EMAIL,
      role: row.ROLE,
      isActive: row.IS_ACTIVE === 1,
      createdAt: row.CREATED_AT,
    })) || [];

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Update user role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['customer', 'staff', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const query = `
      UPDATE users
      SET role = :role, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = :id
    `;

    await executeQuery(query, { role, id });

    res.json({ message: 'User role updated' });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
};
