import mongoose from "mongoose";

const shareSchema = new mongoose.Schema(
  {
    file: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "File",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

shareSchema.index({ expiresAt: 1 });

export default mongoose.model("Share", shareSchema);

