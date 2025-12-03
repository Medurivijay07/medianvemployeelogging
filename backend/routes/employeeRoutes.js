// backend/routes/employeeRoutes.js
const express = require("express");
const router = express.Router();
const {
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
} = require("../controllers/employeeController");

router.post("/employee", createEmployee);
router.get("/employee/:id", getEmployeeById);
router.put("/employee/:id", updateEmployee);
router.delete("/employee/:id", deleteEmployee);

module.exports = router;
