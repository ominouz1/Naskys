import { executeQuery } from '../config/database.js';

// Create order
export const createOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { deliveryAddressId, specialNotes, paymentMethod } = req.body;

    // Get cart items
    const cartQuery = `
      SELECT ci.product_id, ci.quantity, p.price
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.product_id
      WHERE ci.user_id = :userId
    `;

    const cartResult = await executeQuery(cartQuery, { userId });

    if (!cartResult.rows || cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total
    const total = cartResult.rows.reduce((sum, row) => sum + (row.PRICE * row.QUANTITY), 0);

    // Create order
    const orderNumber = `ORD-${Date.now()}`;
    const orderQuery = `
      INSERT INTO orders (order_id, user_id, order_number, total_amount, payment_method, 
                         delivery_address_id, special_notes)
      VALUES (orders_seq.NEXTVAL, :userId, :orderNumber, :total, :paymentMethod, 
              :deliveryAddressId, :specialNotes)
      RETURNING order_id INTO :orderId
    `;

    const orderResult = await executeQuery(orderQuery, {
      userId,
      orderNumber,
      total,
      paymentMethod: paymentMethod || 'paystack',
      deliveryAddressId: deliveryAddressId || null,
      specialNotes: specialNotes || null,
    });

    const orderId = orderResult.outBinds?.orderId?.[0];

    // Add order items
    for (const item of cartResult.rows) {
      const itemQuery = `
        INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price, subtotal)
        VALUES (order_items_seq.NEXTVAL, :orderId, :productId, :quantity, :unitPrice, :subtotal)
      `;

      const subtotal = item.PRICE * item.QUANTITY;
      await executeQuery(itemQuery, {
        orderId,
        productId: item.PRODUCT_ID,
        quantity: item.QUANTITY,
        unitPrice: item.PRICE,
        subtotal,
      });
    }

    // Clear cart
    await executeQuery('DELETE FROM cart_items WHERE user_id = :userId', { userId });

    res.status(201).json({
      message: 'Order created successfully',
      orderId,
      orderNumber,
      total,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

// Get my orders
export const getMyOrders = async (req, res) => {
  try {
    const { userId } = req.user;

    const query = `
      SELECT order_id, order_number, total_amount, status, payment_status, 
             created_at, updated_at
      FROM orders
      WHERE user_id = :userId
      ORDER BY created_at DESC
    `;

    const result = await executeQuery(query, { userId });

    const orders = result.rows?.map(row => ({
      orderId: row.ORDER_ID,
      orderNumber: row.ORDER_NUMBER,
      totalAmount: parseFloat(row.TOTAL_AMOUNT),
      status: row.STATUS,
      paymentStatus: row.PAYMENT_STATUS,
      createdAt: row.CREATED_AT,
      updatedAt: row.UPDATED_AT,
    })) || [];

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get order by ID
export const getOrderById = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const orderQuery = `
      SELECT * FROM orders WHERE order_id = :id AND user_id = :userId
    `;

    const orderResult = await executeQuery(orderQuery, { id, userId });

    if (!orderResult.rows || orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    // Get order items
    const itemsQuery = `
      SELECT oi.product_id, oi.quantity, oi.unit_price, oi.subtotal, p.name, p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      WHERE oi.order_id = :id
    `;

    const itemsResult = await executeQuery(itemsQuery, { id });

    const items = itemsResult.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      name: row.NAME,
      quantity: row.QUANTITY,
      unitPrice: parseFloat(row.UNIT_PRICE),
      subtotal: parseFloat(row.SUBTOTAL),
      imageUrl: row.IMAGE_URL,
    })) || [];

    res.json({
      orderId: order.ORDER_ID,
      orderNumber: order.ORDER_NUMBER,
      totalAmount: parseFloat(order.TOTAL_AMOUNT),
      status: order.STATUS,
      paymentStatus: order.PAYMENT_STATUS,
      paymentMethod: order.PAYMENT_METHOD,
      items,
      createdAt: order.CREATED_AT,
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// Cancel order
export const cancelOrder = async (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    // Check if order belongs to user and can be cancelled
    const checkQuery = `
      SELECT status FROM orders WHERE order_id = :id AND user_id = :userId
    `;

    const checkResult = await executeQuery(checkQuery, { id, userId });

    if (!checkResult.rows || checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (checkResult.rows[0].STATUS !== 'pending') {
      return res.status(400).json({ error: 'Can only cancel pending orders' });
    }

    // Cancel order
    const updateQuery = `
      UPDATE orders 
      SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
      WHERE order_id = :id
    `;

    await executeQuery(updateQuery, { id });

    res.json({ message: 'Order cancelled successfully' });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};

// Get all orders (Admin/Staff)
export const getAllOrders = async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    let query = 'SELECT * FROM orders WHERE 1=1';
    const binds = {};

    if (status) {
      query += ' AND status = :status';
      binds.status = status;
    }

    query += ' ORDER BY created_at DESC OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY';
    binds.offset = parseInt(offset);
    binds.limit = parseInt(limit);

    const result = await executeQuery(query, binds);

    const orders = result.rows?.map(row => ({
      orderId: row.ORDER_ID,
      orderNumber: row.ORDER_NUMBER,
      userId: row.USER_ID,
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

// Update order status (Admin/Staff)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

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
