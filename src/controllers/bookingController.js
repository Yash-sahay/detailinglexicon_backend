const pool = require('../config/db');
const bcrypt = require('bcrypt');

exports.createBooking = async (req, res) => {
    try {
        const {
            customer_name,
            phone_number,
            email_address,
            lead_source,
            vehicle_brand,
            vehicle_model,
            vehicle_number,
            service_type_id,
            inspection_notes,
            inspection_list,
        } = req.body;


        // Get service price from services table
        const serviceResult = await pool.query(
            "SELECT price, name FROM services WHERE id = $1 AND is_active = true",
            [service_type_id]
        );

        if (serviceResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        const service = serviceResult.rows[0];
        const amount = service.price;

        // 1. Ensure Table Exists (as requested previously)
        await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        phone_number VARCHAR(20) NOT NULL,
        email_address VARCHAR(255),
        lead_source VARCHAR(100) NOT NULL,
        vehicle_brand VARCHAR(100),
        vehicle_model VARCHAR(100),
        vehicle_number VARCHAR(50) NOT NULL,
        service_type_id INTEGER,
        inspection_notes TEXT DEFAULT '',
        inspection_list JSONB DEFAULT '[]',
        status VARCHAR(50) DEFAULT 'pending',
        user_id INTEGER, -- Link to users table
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);



        // 2. Validation
        if (!customer_name || !phone_number || !service_type_id || !lead_source || !vehicle_number) {
            return res.status(400).json({
                success: false,
                message: "Required fields missing",
            });
        }

        // --- NEW LOGIC: Check/Create User ---
        let assignedUserId = null;

        if (phone_number) {
            // Check if user exists
            const userCheck = await pool.query(
                "SELECT id FROM users WHERE phone = $1",
                [phone_number]
            );

            if (userCheck.rows.length > 0) {
                assignedUserId = userCheck.rows[0].id;
            } else {
                // Auto-create customer user
                const tempPassword = "detailinglexicon"; // temp password
                const hashedPassword = await bcrypt.hash(tempPassword, 10);

                const newUser = await pool.query(
                    `INSERT INTO users (name, password, phone, role_id) 
           VALUES ($1, $2, $3, $4) RETURNING id`,
                    [customer_name, hashedPassword, phone_number, '4']
                );
                assignedUserId = newUser.rows[0].id;
                console.log(`New user created for ${email_address} with temp password: ${tempPassword}`);
            }
        }
        // ------------------------------------

        // 3. Insert Booking
        const result = await pool.query(
            `
      INSERT INTO bookings 
      (customer_name, phone_number, email_address, lead_source, 
       vehicle_brand, vehicle_model, vehicle_number, service_type_id, 
       inspection_notes, inspection_list, user_id, status, amount)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
      `,
            [
                customer_name,
                phone_number,
                email_address,
                lead_source,
                vehicle_brand,
                vehicle_model,
                vehicle_number,
                service_type_id,
                inspection_notes || "",
                JSON.stringify(inspection_list || []),
                assignedUserId, // Link the booking to the new or existing user
                'pending',
                amount
            ]
        );

        res.status(201).json({
            success: true,
            message: "Booking created and user verified",
            data: result.rows[0],
        });

    } catch (error) {
        console.error("Booking/User Creation Error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// GET ALL BOOKINGS
exports.getAllBookings = async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT 
        b.*, 
        s.name as service_name
      FROM bookings b
      LEFT JOIN services s ON b.service_type_id = s.id
      ORDER BY b.created_at DESC
    `);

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