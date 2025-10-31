import jwt from "jsonwebtoken";
import config from "../../config/config.js";
import BlacklistToken from "../../models/BlacklistToken.js";
import catchAsync from "../../utils/catchAsync.js";
import AppError from "../../utils/AppError.js";
import User from "../../models/User.js";

const getTokenFromReq = (req) =>
  req.cookies?.token || req.header("Authorization")?.split(" ")[1] || null;

export const authenticateUser = catchAsync(async (req, res, next) => {
  const token = getTokenFromReq(req);

  if (!token) {
    return next(new AppError("Access denied. No token provided.", 401));
  }

  const isTokenBlacklisted = await BlacklistToken.findOne({ token });

  if (isTokenBlacklisted) {
    return next(new AppError("Invalid token. Token has been blacklisted.", 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    return next(new AppError("Invalid token. Please log in again.", 401));
  }

  const user = await User.findById(decoded.id).select("+password");

  if (!user) {
    return next(new AppError("User not found.", 404));
  }

  if (user.changedPasswordAfter && user.changedPasswordAfter(decoded.iat)) {
    return next(
      new AppError("Password recently changed. Please log in again.", 401)
    );
  }

  req.user = user;
  req.user.password = undefined;
  next();
});
