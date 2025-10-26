const express = require('express');
const {getOrders, updateOrderStatus, createOrder, getAllOrders} = require("../controllers/orderController");
const {isAuthenticatedUser} = require("../middleware/auth");

const router = express.Router();

router.post('/orders', createOrder);
router.get('/orders', getOrders);
router.get('/orders/all', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);



module.exports = router;
