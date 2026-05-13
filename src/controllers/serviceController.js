const pool = require("../config/db");

// CREATE SERVICE
exports.createService = async (req, res) => {
  try {
    const { name, description, price, icon, is_active } = req.body;

    // Validation
    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: "Name and Price are required",
      });
    }

    // Check if service name already exists
    const existing = await pool.query(
      "SELECT * FROM services WHERE name = $1",
      [name]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Service with this name already exists",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO services (name, description, price, icon, is_active)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [name, description, price, icon || null, is_active ?? true]
    );

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// GET ALL SERVICES
exports.getAllServices = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM services ORDER BY id ASC");

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
// GET ALL FOR ADMIN SERVICES
exports.getAllAdminServices = async (req, res) => {
  try {

    const result = await pool.query(`
        SELECT 
        s.id,
        s.name,
        s.description,
        s.price,
        s.icon,
        s.is_active,
        s.created_at,

        COUNT(b.id) AS total_bookings,

        COUNT(
          CASE 
            WHEN b.status = 'completed' THEN 1
          END
        ) AS completed_bookings,

        COUNT(
          CASE 
            WHEN b.status = 'pending' THEN 1
          END
        ) AS pending_bookings,

        COALESCE(
          SUM(
            CASE 
              WHEN b.status = 'completed' THEN b.amount
              ELSE 0
            END
          ),
          0
        ) AS total_revenue

    FROM services s

    LEFT JOIN bookings b
      ON b.service_type_id = s.id

    GROUP BY s.id

    ORDER BY total_revenue DESC
    `);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// GET SINGLE SERVICE
exports.getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM services WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// UPDATE SERVICE
exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, icon, is_active } = req.body;

    const result = await pool.query(
      `
      UPDATE services
      SET 
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        icon = COALESCE($4, icon),
        is_active = COALESCE($5, is_active)
      WHERE id = $6
      RETURNING *
      `,
      [name, description, price, icon, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE SERVICE
exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM services WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};