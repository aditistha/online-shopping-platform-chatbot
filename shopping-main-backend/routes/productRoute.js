const express = require('express');
const { createProduct, getProducts,getProductById, updateProduct, deleteProduct} = require('../controllers/productController');
const upload = require('../middleware/upload');  // Import the multer upload middleware

const router = express.Router();

router.post('/products', upload.single('image'), createProduct);  // Use multer middleware
router.put('/products/:id', upload.single('image'), updateProduct);  // Use multer middleware

router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.delete('/products/:id', deleteProduct);



module.exports = router;
