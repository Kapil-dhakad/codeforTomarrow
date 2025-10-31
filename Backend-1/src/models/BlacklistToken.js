import { model, Schema } from "mongoose";

const blacklistSchema = new Schema({
  token: {
    type: String,
    required: [true, "token is required."],
    unique: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400,
  },
});

const BlacklistToken = model("BlacklistToken", blacklistSchema);

export default BlacklistToken;
