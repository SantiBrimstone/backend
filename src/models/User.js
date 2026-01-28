const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, unique: true },
    email: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: true },

    role: { type: String, enum: ["user", "admin"], default: "user" },

    image: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },

    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
