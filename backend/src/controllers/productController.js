import { executeQuery } from '../config/database.js';

// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const { categoryId, search, limit = 20, offset = 0 } = req.query;

    let query = `
      SELECT p.product_id, p.name, p.description, p.price, p.image_url, 
             p.is_available, p.rating, p.review_count, c.name as category_name
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      WHERE 1=1
    `;

    const binds = {};

    if (categoryId) {
      query += ' AND p.category_id = :categoryId';
      binds.categoryId = categoryId;
    }

    if (search) {
      query += ' AND (p.name LIKE :search OR p.description LIKE :search)';
      binds.search = `%${search}%`;
    }

    query += ' ORDER BY p.created_at DESC OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY';
    binds.offset = parseInt(offset);
    binds.limit = parseInt(limit);

    const result = await executeQuery(query, binds);

    const products = result.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      name: row.NAME,
      description: row.DESCRIPTION,
      price: parseFloat(row.PRICE),
      imageUrl: row.IMAGE_URL,
      isAvailable: row.IS_AVAILABLE === 1,
      rating: row.RATING,
      reviewCount: row.REVIEW_COUNT,
      categoryName: row.CATEGORY_NAME,
    })) || [];

    res.json({ products, total: products.length });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Get product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT p.*, c.name as category_name, i.quantity_in_stock
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      LEFT JOIN inventory i ON p.product_id = i.product_id
      WHERE p.product_id = :id
    `;

    const result = await executeQuery(query, { id });

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = result.rows[0];
    res.json({
      productId: product.PRODUCT_ID,
      name: product.NAME,
      description: product.DESCRIPTION,
      price: parseFloat(product.PRICE),
      imageUrl: product.IMAGE_URL,
      isAvailable: product.IS_AVAILABLE === 1,
      rating: product.RATING,
      reviewCount: product.REVIEW_COUNT,
      categoryName: product.CATEGORY_NAME,
      quantityInStock: product.QUANTITY_IN_STOCK || 0,
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// Get products by category
export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const query = `
      SELECT * FROM products
      WHERE category_id = :categoryId AND is_available = 1
      ORDER BY created_at DESC
    `;

    const result = await executeQuery(query, { categoryId });

    const products = result.rows?.map(row => ({
      productId: row.PRODUCT_ID,
      name: row.NAME,
      description: row.DESCRIPTION,
      price: parseFloat(row.PRICE),
      imageUrl: row.IMAGE_URL,
      isAvailable: row.IS_AVAILABLE === 1,
      rating: row.RATING,
      reviewCount: row.REVIEW_COUNT,
    })) || [];

    res.json({ products });
  } catch (error) {
    console.error('Get category products error:', error);
    res.status(500).json({ error: 'Failed to fetch category products' });
  }
};

// Get product reviews
export const getProductReviews = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT r.review_id, r.rating, r.comment, r.created_at,
             u.first_name, u.last_name, r.is_verified_purchase
      FROM reviews r
      JOIN users u ON r.user_id = u.user_id
      WHERE r.product_id = :id
      ORDER BY r.created_at DESC
    `;

    const result = await executeQuery(query, { id });

    const reviews = result.rows?.map(row => ({
      reviewId: row.REVIEW_ID,
      rating: row.RATING,
      comment: row.COMMENT,
      userName: `${row.FIRST_NAME} ${row.LAST_NAME}`,
      isVerifiedPurchase: row.IS_VERIFIED_PURCHASE === 1,
      createdAt: row.CREATED_AT,
    })) || [];

    res.json({ reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

// Add review
export const addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { rating, comment } = req.body;

    if (!rating || rating < 0 || rating > 5) {
      return res.status(400).json({ error: 'Invalid rating' });
    }

    // Insert review
    const query = `
      INSERT INTO reviews (review_id, product_id, user_id, rating, comment, is_verified_purchase)
      VALUES (reviews_seq.NEXTVAL, :productId, :userId, :rating, :comment, 1)
    `;

    await executeQuery(query, {
      productId: id,
      userId,
      rating,
      comment: comment || null,
    });

    res.status(201).json({ message: 'Review added successfully' });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: 'Failed to add review' });
  }
};

// Create product (Admin)
export const createProduct = async (req, res) => {
  try {
    const { name, description, categoryId, price, imageUrl } = req.body;

    if (!name || !categoryId || !price) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const query = `
      INSERT INTO products (product_id, category_id, name, description, price, image_url, is_available)
      VALUES (products_seq.NEXTVAL, :categoryId, :name, :description, :price, :imageUrl, 1)
      RETURNING product_id INTO :productId
    `;

    const result = await executeQuery(query, {
      categoryId,
      name,
      description: description || null,
      price,
      imageUrl: imageUrl || null,
    });

    const productId = result.outBinds?.productId?.[0];

    // Initialize inventory
    const inventoryQuery = `
      INSERT INTO inventory (inventory_id, product_id, quantity_in_stock, reorder_level)
      VALUES (inventory_seq.NEXTVAL, :productId, 0, 10)
    `;

    await executeQuery(inventoryQuery, { productId });

    res.status(201).json({ message: 'Product created', productId });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Update product (Admin)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, imageUrl, isAvailable } = req.body;

    const query = `
      UPDATE products
      SET name = COALESCE(:name, name),
          description = COALESCE(:description, description),
          price = COALESCE(:price, price),
          image_url = COALESCE(:imageUrl, image_url),
          is_available = COALESCE(:isAvailable, is_available),
          updated_at = CURRENT_TIMESTAMP
      WHERE product_id = :id
    `;

    await executeQuery(query, {
      name,
      description,
      price,
      imageUrl,
      isAvailable,
      id,
    });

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
