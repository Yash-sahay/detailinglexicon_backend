const pool = require('../config/db');
const bcrypt = require('bcrypt');
const generateToken = require('../utils/jwt');


// =========================
// REGISTER
// =========================
exports.register = async (req, res) => {
  try {
    const { name, email, password, role_id } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required',
      });
    }

    // Check existing user
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        message: 'User already exists',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Default role = user
    let finalRoleId = role_id;

    if (!finalRoleId) {
      const defaultRole = await pool.query(
        "SELECT id FROM roles WHERE name = 'user' LIMIT 1"
      );

      finalRoleId = defaultRole.rows[0].id;
    }

    // Insert user
    const result = await pool.query(
      `INSERT INTO users(name, email, password, role_id)
       VALUES($1, $2, $3, $4)
       RETURNING id, name, email, role_id`,
      [name, email, hashedPassword, finalRoleId]
    );

    const user = result.rows[0];

    // Generate JWT
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error',
    });
  }
};


// =========================
// LOGIN
// =========================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      `SELECT users.*, roles.name AS role
       FROM users
       LEFT JOIN roles
       ON users.role_id = roles.id
       WHERE users.email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: 'Invalid credentials',
      });
    }

    const user = result.rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid credentials',
      });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error',
    });
  }
};


// =========================
// PROFILE
// =========================
exports.profile = async (req, res) => {
  res.json({
    message: 'Protected profile route',
    user: req.user,
  });
};


// =========================
// CREATE ROLE
// =========================
exports.createRole = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: 'Role name is required',
      });
    }

    // Check existing role
    const existingRole = await pool.query(
      'SELECT * FROM roles WHERE name = $1',
      [name]
    );

    if (existingRole.rows.length > 0) {
      return res.status(400).json({
        message: 'Role already exists',
      });
    }

    // Insert role
    const result = await pool.query(
      `INSERT INTO roles(name)
       VALUES($1)
       RETURNING *`,
      [name]
    );

    res.status(201).json({
      message: 'Role created successfully',
      role: result.rows[0],
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error',
    });
  }
};


// =========================
// GET ROLES
// =========================
exports.getRoles = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM roles ORDER BY id ASC'
    );

    res.json({
      roles: result.rows,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Server error',
    });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const customers = await pool.query(`
      SELECT 
        u.id,
        u.name,
        u.phone,
        
        COUNT(b.id) AS total_bookings,

        COUNT(
          CASE 
            WHEN b.status = 'completed' THEN 1 
          END
        ) AS completed_bookings,

        COALESCE(SUM(b.amount), 0) AS total_spent,

        ARRAY_REMOVE(ARRAY_AGG(DISTINCT b.lead_source), NULL) AS lead_sources

      FROM users u

      LEFT JOIN bookings b 
        ON b.user_id = u.id

      WHERE u.role_id = 4

      GROUP BY u.id

      ORDER BY total_spent DESC
    `);

    if (customers.rows.length > 0) {
      return res.status(200).json({
        success: true,
        message: 'Customers fetched successfully',
        data: customers.rows,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: 'No customer found.',
      });
    }

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};