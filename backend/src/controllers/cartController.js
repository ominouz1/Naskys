import { executeQuery } from '../config/database.js';

// Get cart
export const getCart = async (req, res) => {
  try {
    const { userId } = req.user;

    const query = `
      SELECT ci.cart_item_id, ci.product_id, ci.quantity, 
             p.name, p.price, p.image_url
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.product_id
      WHERE ci.user_id = :userId
      ORDER BY ci.added_at DESC
    `;

    const result = await executeQuery(query, { userId });

    const items = result.rows?.map(row => ({
      cartItemId: row.CART_ITEM_ID,
      productId: row.PRODUCT_ID,
      quantity: row.QUANTITY,
      name: row.NAME,
      price: parseFloat(row.PRICE),
      imageUrl: row.IMAGE_URL,
      subtotal: parseFloat(row.PRICE) * row.QUANTITY,
    })) || [];

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({ items, total, itemCount: items.length });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

// Add to cart
export const addToCart = async (req, res) => {
  try {
    const { userId } = req.user;
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Invalid product or quantity' });
    }

    // Check if item already in cart
    const checkQuery = `
      SELECT cart_item_id FROM cart_items 
      WHERE user_id = :userId AND product_id = :productId
    `;

    const checkResult = await executeQuery(checkQuery, { userId, productId });

    if (checkResult.rows && checkResult.rows.length > 0) {
      // Update quantity
      const updateQuery = `
        UPDATE cart_items 
        SET quantity = quantity + :quantity
        WHERE user_id = :userId AND product_id = :productId
      `;
      await executeQuery(updateQuery, { userId, productId, quantity });
    } else {
      // Add new item
      const insertQuery = `
        INSERT INTO cart_items (cart_item_id, user_id, product_id, quantity)
        VALUES (cart_seq.NEXTVAL, :userId, :productId, :quantity)
      `;
      await executeQuery(insertQuery, { userId, productId, quantity });
    }

    res.status(201).json({ message: 'Item added to cart' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

// Update cart item
export const updateCartItem = async (req, res) => {
  try {
    const { userId } = req.user;
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    const query = `
      UPDATE cart_items 
      SET quantity = :quantity
      WHERE cart_item_id = :itemId AND user_id = :userId
    `;

    await executeQuery(query, { quantity, itemId, userId });

    res.json({ message: 'Cart item updated' });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
};

// Remove from cart
export const removeFromCart = async (req, res) => {
  try {
    const { userId } = req.user;
    const { itemId } = req.params;

    const query = `
      DELETE FROM cart_items 
      WHERE cart_item_id = :itemId AND user_id = :userId
    `;

    await executeQuery(query, { itemId, userId });

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    const { userId } = req.user;

    const query = 'DELETE FROM cart_items WHERE user_id = :userId';
    await executeQuery(query, { userId });

    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};
