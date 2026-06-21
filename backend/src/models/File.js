import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    folder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
    },
    originalName: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    storageName: {
      type: String,
      required: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "cloudinary",
    },
    cloudinaryPublicId: {
      type: String,
      default: null,
    },
    cloudinaryUrl: {
      type: String,
      default: null,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      default: "General",
      trim: true,
    },
    extension: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

fileSchema.index({
  originalName: "text",
  displayName: "text",
  category: "text",
});

export default mongoose.model("File", fileSchema);
