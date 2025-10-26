const express = require("express");
const { getAdminDashboardStats } = require("../controllers/adminController");
const { isAuthenticatedUser, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

// Admin-only dashboard stats route
router.get("/admin/dashboard-stats",getAdminDashboardStats);

module.exports = router;
