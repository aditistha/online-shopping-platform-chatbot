//verifyAccount

const verificationToken = user.getVerificationToken();
await user.save();

// Send verification email (assuming a function `sendEmail`)
const verificationUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/verify/${verificationToken}`;
await sendEmail({
  email: user.email,
  subject: 'Account Verification',
  message: `Please verify your account by clicking the following link: ${verificationUrl}`,
});
