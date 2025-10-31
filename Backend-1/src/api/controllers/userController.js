import catchAsync from "../../utils/catchAsync.js";
import { registerUser, loginUser, logoutUser } from "../services/userService.js";
import { sendPasswordResetEmail } from "../services/emailService.js";
import AppError from "../../utils/AppError.js";
import config from "../../config/config.js";
import User from "../../models/User.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import generateToken from "../../utils/generateToken.js";

export const register = catchAsync(async (req, res, next) => {
  const { newUser, token } = await registerUser(req.body);

  res.cookie("token", token, {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
    maxAge: config.jwtCookieExpiresInMs,
  });

  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: newUser._id,
      fullName: `${newUser.fullname.firstName} ${newUser.fullname.lastName}`,
      email: newUser.email,
    },
    token,
  });
});

// Login User
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await loginUser(email, password);

  res.cookie("token", token, {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
    maxAge: config.jwtCookieExpiresInMs,
  });

  res.status(200).json({
    message: "Logged in successfully",
    user: {
      id: user._id,
      fullName: `${user.fullname.firstName} ${user.fullname.lastName}`,
      email: user.email,
    },
    token,
  });
});

// Profile
export const profile = catchAsync(async (req, res, next) => {
  const userSafe = {
    id: req.user._id,
    fullname: req.user.fullname,
    email: req.user.email,
    createdAt: req.user.createdAt,
  };

  res.status(200).json({
    status: "success",
    data: {
      user: userSafe,
    },
  });
});

// Logout
export const logout = catchAsync(async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return next(new AppError("No token provided", 401));
  }

  await logoutUser(token);
  res.clearCookie("token", {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
  });
  res.status(200).json({ message: "Logged out successfully" });
});

//FORGOT PASSWORD
export const forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return res.status(200).json({
      status: "success",
      message: "If the user exists, a password reset link has been sent to their email.",
    });
  }
  const resetToken = user.createPasswordResetToken();

  await user.save({ validateBeforeSave: false });

  const clientResetUrl = config.frontendUrl || "http://localhost:3000";
  const resetUrl = `${clientResetUrl}/reset-password.html?token=${resetToken}`;

  try {
    await sendPasswordResetEmail(user.email, resetUrl);

    res.status(200).json({
      status: "success",
      message: "Password reset link sent to email!",
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new AppError(
        "There was an error sending the email. Please try again later!",
        500
      )
    );
  }
});

// RESET PASSWORD
export const resetPassword = catchAsync(async (req, res, next) => {
  const token = req.params.token;
  if (!token) {
    return next(new AppError("Token is required", 400));
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError("Token is invalid or has expired (5 minutes).", 400));
  }

  user.password = req.body.newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  const newToken = generateToken(user._id);

  res.cookie("token", newToken, {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
    maxAge: config.jwtCookieExpiresInMs,
  });

  res.status(200).json({
    status: "success",
    message: "Password reset successful. You are now logged in.",
    token: newToken,
  });
});
