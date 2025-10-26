const jwt = require("jsonwebtoken");

const sendToken = (user, statusCode, res) => {
  const accessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  const refreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d", 
  });

  const cookieExpire = Number(process.env.COOKIE_EXPIRE) || 7;
  const cookieOptions = {
    expires: new Date(Date.now() + cookieExpire * 24 * 60 * 60 * 1000),
    httpOnly: true, 
    secure: process.env.PORT === "production", 
    sameSite: "Strict",
  };

  res.status(statusCode)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      success: true,
      user,
      accessToken,
    });
};
module.exports = sendToken;
