const express = require("express");
const { getCategories, createCategory,getCategoryItems,getCategoryById ,deleteCategoryById,updateCategoryById} = require("../../controllers/categoryController");

const router = express.Router();
router.post("/createCategory", createCategory);
router.get("/getCategories", getCategories);
router.get("/:slug", getCategoryItems);
router.get("/id/:id", getCategoryById);
router.delete("/deleteCategoryById/:id", deleteCategoryById);
router.put("/updateCategoryById/:id", updateCategoryById);
module.exports = router;
