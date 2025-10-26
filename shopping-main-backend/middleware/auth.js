const ErrorHandler = require("../utils.js/errorHandler");
const catchAsyncErrors = require("../middleware/catchAyncError");
const jwt = require("jsonwebtoken");
const User = require("../model/userModel");

exports.isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {
  let token;

  // Check if token is in the Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];

    console.log("Bearer token",token);
    // If no token is found
    if (!token) {
      return next(new ErrorHandler("Please Login to access this resource", 401));
    }

    try {
      // Verify the token using JWT_SECRET from environment variables
      const decodedData = jwt.verify(token, process.env.JWT_SECRET);

      // Attach the user to the request object
      req.user = await User.findById(decodedData.id);

      // If no user found, return an error
      if (!req.user) {
        return next(new ErrorHandler("User not found", 404));
      }

      next();
    } catch (error) {
      // If JWT verification fails (e.g., token expired or invalid)
      return next(new ErrorHandler("Token is invalid or expired", 401));
    }
  } else {
    // If authorization header is not present
    return next(new ErrorHandler("Please Login to access this resource", 401));
  }
});

exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // If the user's role is not authorized
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(`Role: ${req.user.role} is not allowed to access this resource`, 403)
      );
    }

    next();
  };
};
