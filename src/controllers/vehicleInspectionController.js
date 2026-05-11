const pool = require("../config/db");


// CREATE
exports.createInspection = async (req, res) => {
  try {

    const { name, icon } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    // check existing
    const existing = await pool.query(
      `
      SELECT * FROM vehicle_inspections
      WHERE name = $1
      `,
      [name]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Inspection already exists",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO vehicle_inspections
      (name, icon)
      VALUES ($1, $2)
      RETURNING *
      `,
      [name, icon || null]
    );

    res.status(201).json({
      success: true,
      message: "Inspection created successfully",
      data: result.rows[0],
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// GET ALL
exports.getAllInspections = async (req, res) => {
  try {

    const result = await pool.query(
      `
      SELECT *
      FROM vehicle_inspections
      ORDER BY id DESC
      `
    );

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


// GET SINGLE
exports.getInspectionById = async (req, res) => {
  try {

    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT *
      FROM vehicle_inspections
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// UPDATE
exports.updateInspection = async (req, res) => {
  try {

    const { id } = req.params;

    const { name, icon } = req.body;

    const result = await pool.query(
      `
      UPDATE vehicle_inspections
      SET
        name = $1,
        icon = $2
      WHERE id = $3
      RETURNING *
      `,
      [name, icon, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inspection updated successfully",
      data: result.rows[0],
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// DELETE
exports.deleteInspection = async (req, res) => {
  try {

    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM vehicle_inspections
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inspection deleted successfully",
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};