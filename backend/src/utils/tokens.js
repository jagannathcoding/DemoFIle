import jwt from "jsonwebtoken";

export const generateAuthToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

export const generateShareAccessToken = (shareId) =>
  jwt.sign({ shareId }, process.env.SHARE_ACCESS_SECRET, {
    expiresIn: process.env.SHARE_ACCESS_EXPIRES_IN || "15m",
  });

export const verifyShareAccessToken = (token) =>
  jwt.verify(token, process.env.SHARE_ACCESS_SECRET);

