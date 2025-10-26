 const express = require("express");
 const { addToCart } = require("../controllers/itemscontroller");
 const { getCategoryByIdHelper } = require("../controllers/categoryController");
 const router = express.Router();


 router.get("/add-to-cart/:id", addToCart); 
//  router.get("/add-to-cart", getCategoryByIdHelper); 


 module.exports = router;