// backend/controllers/employeeController.js
const pool = require("../db/db");

// helper to insert into logs table
async function logOperation(username, email, operation) {
  await pool.query(
    `INSERT INTO logs (username, email, operation)
     VALUES ($1, $2, $3)`,
    [username, email, operation]
  );
}

// ---------------- CREATE ----------------
exports.createEmployee = async (req, res) => {
  try {
    const { emp_id, username, email } = req.body;

    // inline validation
    if (!emp_id || isNaN(Number(emp_id))) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Employee ID is required." });
    }
    if (!username || username.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Username is required." });
    }
    if (!email || email.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res
        .status(400)
        .json({ success: false, message: "Email is invalid." });
    }

    await pool.query(
      `INSERT INTO employees (emp_id, username, email)
       VALUES ($1, $2, $3)`,
      [Number(emp_id), username.trim(), email.trim()]
    );

    await logOperation(username.trim(), email.trim(), "C");

    res.status(201).json({
      success: true,
      message: "Employee created successfully."
    });
  } catch (err) {
    console.error("Create error:", err);

    if (err.code === "23505") {
      return res
        .status(400)
        .json({ success: false, message: "Employee ID already exists." });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};

// ---------------- READ ----------------
exports.getEmployeeById = async (req, res) => {
  try {
    const emp_id = req.params.id;

    if (!emp_id || isNaN(Number(emp_id))) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Employee ID is required." });
    }

    const result = await pool.query(
      `SELECT emp_id, username, email FROM employees WHERE emp_id = $1`,
      [Number(emp_id)]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found." });
    }

    const employee = result.rows[0];

    await logOperation(employee.username, employee.email, "R");

    res.json({
      success: true,
      data: employee
    });
  } catch (err) {
    console.error("Read error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};

// ---------------- UPDATE ----------------
exports.updateEmployee = async (req, res) => {
  try {
    const emp_id = req.params.id;
    const { username, email } = req.body;

    if (!emp_id || isNaN(Number(emp_id))) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Employee ID is required." });
    }
    if (!username || username.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Username is required." });
    }
    if (!email || email.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res
        .status(400)
        .json({ success: false, message: "Email is invalid." });
    }

    const result = await pool.query(
      `UPDATE employees
       SET username = $1, email = $2
       WHERE emp_id = $3
       RETURNING emp_id, username, email`,
      [username.trim(), email.trim(), Number(emp_id)]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found." });
    }

    const updated = result.rows[0];

    await logOperation(updated.username, updated.email, "U");

    res.json({
      success: true,
      message: "Employee updated successfully.",
      data: updated
    });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};

// ---------------- DELETE ----------------
exports.deleteEmployee = async (req, res) => {
  try {
    const emp_id = req.params.id;

    if (!emp_id || isNaN(Number(emp_id))) {
      return res
        .status(400)
        .json({ success: false, message: "Valid Employee ID is required." });
    }

    const existing = await pool.query(
      `SELECT username, email FROM employees WHERE emp_id = $1`,
      [Number(emp_id)]
    );

    if (existing.rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found." });
    }

    const { username, email } = existing.rows[0];

    await pool.query(`DELETE FROM employees WHERE emp_id = $1`, [
      Number(emp_id)
    ]);

    await logOperation(username, email, "D");

    res.json({
      success: true,
      message: "Employee deleted successfully."
    });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};
