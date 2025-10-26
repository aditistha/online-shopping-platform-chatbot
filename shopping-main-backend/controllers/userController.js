const User = require("../model/userModel");
const ErrorHandler = require("../utils.js/errorHandler");
const sendToken = require("../utils.js/jwtToken");
const catchAsyncErrors = require("../middleware/catchAyncError");
const sendEmail = require("../utils.js/sendEmail");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");


// Register a User
const registerUser = catchAsyncErrors(async (req, res, next) => {
  console.log(req.body); 
  const { name, email, password, confirmPassword, role, phone } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return next(new ErrorHandler("User Already Exists", 400));
  }

  if (password !== confirmPassword) {
    return next(new ErrorHandler("Passwords do not match", 400));
  }

  const user = await User.create({
    name,
    email,
    password,
    confirmPassword, 
    role,
    phone
  });

  sendToken(user, 201, res);
});


const loginUser = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;
  console.log(req.body);

  // Check if email and password are provided
  if (!email || !password) {
    return next(new ErrorHandler("Please Enter Email & Password", 400));
  }

  // Find the user by email and include password field
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  // Check if password matches
  const isPasswordMatched = await user.comparePassword(password);

  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid email or password", 401));
  }

  // Send tokens (access and refresh) in response
  sendToken(user, 200, res);
});

const refreshToken = catchAsyncErrors(async (req, res, next) => {
  // Get refresh token from cookie
  const token = req.cookies.refreshToken;
  console.log(token);
  

  if (!token) {
    return next(new ErrorHandler("No refresh token found. Please login again.", 401));
  }

  // Verify refresh token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    console.log(err);
    return next(new ErrorHandler("Invalid or expired refresh token. Please login again.", 401));
  }

  // Find user by ID in token payload
  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new ErrorHandler("User not found.", 404));
  }

  // Issue new tokens
  sendToken(user, 200, res);
});



// Logout User
const logout = catchAsyncErrors(async (req, res, next) => {
  // Clear access token
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "Lax",
    secure: process.env.NODE_ENV === "production",
  });

  // Clear refresh token
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: "Lax",
    secure: process.env.NODE_ENV === "production",
  });

  res.status(200).json({
    success: true,
    message: "Logged Out",
  });
});



//Forgot Password
const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
   console.log(user);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  //Get reset password token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${req.protocol}://${req.get(
    "host"
  )}/api/v1/password/reset/${resetToken}`;

  const message = `Your password reset token is :- \n\n ${resetPasswordUrl} \n\nIf you have not requested this email then, please ignore it.`;

  try {
    await sendEmail({
      email: user.email,
      subject: `Password Recovery`,
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(new ErrorHandler(error.message, 500));
  }
});


//ResetPassword
const resetPassword = catchAsyncErrors(async (req, res, next) => {
  // creating token hash
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(
      new ErrorHandler(
        "Reset Password Token is invalid or has been expired",
        400
      )
    );
  }

  // Log body to debug
  console.log(req.body, 'ResetPassword body');

  // Validate inputs
  const { password, confirmPassword } = req.body;
  if (!password || !confirmPassword) {
    return next(new ErrorHandler("Please enter both password and confirmPassword", 400));
  }

  if (password !== confirmPassword) {
    return next(new ErrorHandler("Passwords do not match", 400));
  }

  // Set new password
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  sendToken(user, 200, res);
});
// ---------- admin CRUD helpers ----------
const catchAsync = require('../middleware/catchAyncError');
const bcrypt     = require('bcrypt');

const getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find().select('-password');
  res.status(200).json(users);
});

const createUser = catchAsync(async (req, res, next) => {
  const { name, email, phone, role, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  const user = await User.create({
    name, email, phone, role,
    password: hashed
  });
  res.status(201).json(user);
});

const updateUser = catchAsync(async (req, res, next) => {
  const { name, email, phone, role } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { name, email, phone, role },
    { new: true, runValidators: true }
  ).select('-password');
  if (!user) return next(new ErrorHandler('User not found', 404));
  res.status(200).json(user);
});

const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new ErrorHandler('User not found', 404));
  res.status(200).json({ success: true, message: 'User deleted' });
});

// ---------- single export ----------
module.exports = {
  registerUser,
  loginUser,
  logout,
  forgotPassword,
  resetPassword,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  refreshToken
};