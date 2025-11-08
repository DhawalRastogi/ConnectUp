// user.js
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  image: { type: String },
  branch: { type: String, required: false },
  year: { type: Number, required: false },
  bio: String,
  connections: [String],
});

module.exports = mongoose.model("User", UserSchema);
