import Folder from "../models/Folder.js";
import File from "../models/File.js";

export const getFolders = async (req, res) => {
  const folders = await Folder.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(folders);
};

export const createFolder = async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ message: "Folder name is required" });
  }

  const folder = await Folder.create({
    name: name.trim(),
    owner: req.user._id,
  });

  res.status(201).json(folder);
};

export const deleteFolder = async (req, res) => {
  const folder = await Folder.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!folder) {
    return res.status(404).json({ message: "Folder not found" });
  }

  await File.updateMany({ folder: folder._id, owner: req.user._id }, { folder: null });
  await folder.deleteOne();

  res.json({ message: "Folder deleted" });
};

