const express = require("express");
const router = express.Router();

// Make sure the path to productController.js is correct relative to this file
const { searchProducts } = require("../controllers/searchContrller");

router.get("/search", searchProducts);

module.exports = router;
