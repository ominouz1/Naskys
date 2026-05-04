import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { executeQuery } from '../config/database.js';

// Generate JWT token
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Register new user
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user already exists
    const checkQuery = 'SELECT user_id FROM users WHERE email = :email';
    const checkResult = await executeQuery(checkQuery, { email });

    if (checkResult.rows && checkResult.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const insertQuery = `
      INSERT INTO users (user_id, first_name, last_name, email, phone, password_hash, role)
      VALUES (users_seq.NEXTVAL, :firstName, :lastName, :email, :phone, :password, 'customer')
      RETURNING user_id INTO :userId
    `;

    const result = await executeQuery(insertQuery, {
      firstName,
      lastName,
      email,
      phone: phone || null,
      password: hashedPassword,
    });

    const userId = result.outBinds?.userId?.[0];

    // Generate token
    const token = generateToken(userId, email, 'customer');

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { userId, email, firstName, lastName, role: 'customer' },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Get user
    const query = 'SELECT * FROM users WHERE email = :email';
    const result = await executeQuery(query, { email });

    if (!result.rows || result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.PASSWORD_HASH);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active
    if (!user.IS_ACTIVE) {
      return res.status(401).json({ error: 'User account is inactive' });
    }

    // Generate token
    const token = generateToken(user.USER_ID, user.EMAIL, user.ROLE);

    res.json({
      message: 'Login successful',
      token,
      user: {
        userId: user.USER_ID,
        email: user.EMAIL,
        firstName: user.FIRST_NAME,
        lastName: user.LAST_NAME,
        role: user.ROLE,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Logout
export const logout = async (req, res) => {
  // Token is invalidated on the client side
  res.json({ message: 'Logout successful' });
};

// Get profile
export const getProfile = async (req, res) => {
  try {
    const { userId } = req.user;

    const query = 'SELECT user_id, first_name, last_name, email, phone, role, is_active FROM users WHERE user_id = :userId';
    const result = await executeQuery(query, { userId });

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      userId: user.USER_ID,
      firstName: user.FIRST_NAME,
      lastName: user.LAST_NAME,
      email: user.EMAIL,
      phone: user.PHONE,
      role: user.ROLE,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update profile
export const updateProfile = async (req, res) => {
  try {
    const { userId } = req.user;
    const { firstName, lastName, phone } = req.body;

    const query = `
      UPDATE users 
      SET first_name = COALESCE(:firstName, first_name),
          last_name = COALESCE(:lastName, last_name),
          phone = COALESCE(:phone, phone),
          updated_at = CURRENT_TIMESTAMP
      WHERE user_id = :userId
    `;

    await executeQuery(query, { firstName, lastName, phone, userId });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { userId } = req.user;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password required' });
    }

    // Get user
    const getUserQuery = 'SELECT password_hash FROM users WHERE user_id = :userId';
    const result = await executeQuery(getUserQuery, { userId });

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, result.rows[0].PASSWORD_HASH);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    const updateQuery = `
      UPDATE users 
      SET password_hash = :newPassword, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = :userId
    `;

    await executeQuery(updateQuery, { newPassword: hashedPassword, userId });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
};
