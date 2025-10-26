const express = require("express");



const {registerUser}=require('../../controllers/userController')
const upload = require("../../utils.js/multer");
const { isAuthenticatedUser, authorizeRoles } = require("../../middleware/auth");

const router = express.Router();

module.exports = router;