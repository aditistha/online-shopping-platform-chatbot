const Category = require('../model/category');
const catchAsyncErrors = require('../middleware/catchAyncError');

// @desc Get all categories
exports.getAllCategories = catchAsyncErrors(async (req, res, next) => {
  const categories = await Category.find();
  res.status(200).json({ success: true, categories });
});

// @desc Create a category
exports.createCategory = catchAsyncErrors(async (req, res, next) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});
