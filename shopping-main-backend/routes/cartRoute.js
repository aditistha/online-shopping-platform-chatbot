const express = require('express');
const { addToCart, getCartItems, getCartCount, updateCartItem, removeCartItem, removeAllCartItems} = require('../controllers/cartController');
const {isAuthenticatedUser} = require("../middleware/auth");
const router = express.Router();

router.post('/carts', addToCart);
router.get('/carts', getCartItems);
router.get('/carts/count',getCartCount );
router.put('/carts/:id', updateCartItem);
router.delete('/carts/all', removeAllCartItems);
router.delete('/carts/:id', removeCartItem);


module.exports = router;
