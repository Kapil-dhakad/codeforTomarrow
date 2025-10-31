// src/models/User.js
import { model, Schema } from "mongoose";
import crypto from "crypto";
import bcrypt from "bcrypt";
import config from "../config/config.js";

const userSchema = new Schema(
  {
    fullname: {
      firstName: {
        type: String,
        required: [true, "First name is required."],
        minlength: [3, "First name must be at least 3 characters long."],
        trim: true,
      },
      lastName: {
        type: String,
        required: [true, "Last name is required."],
        minlength: [3, "Last name must be at least 3 characters long."],
        trim: true,
      },
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please fill a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [8, "Password must be at least 8 characters long."],
      select: false,
    },
    passwordChangedAt: Date,
    passwordResetToken: { type: String, select: false }, 
    passwordResetExpires: { type: Date, select: false }, 
    active: {
      type: Boolean,
      default: true,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ email: 1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const saltRounds = 10;
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

userSchema.pre("save", function (next) {
  if (!this.isModified("password") || this.isNew) return next();
  this.passwordChangedAt = Date.now() - 1000;
  next();
});

userSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.passwordResetExpires =
    Date.now() + config.resetTokenExpiresInMinutes * 60 * 1000;

  return resetToken;
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

const User = model("User", userSchema);

export default User;