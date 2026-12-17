import User from "../models/User.js";
import Message from "../models/Message.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverRoom, io } from "../lib/socket.js";
import mongoose from "mongoose";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } })
      .select("fullName profilePic")
      .lean();

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    // Validate userToChatId
    if (!mongoose.Types.ObjectId.isValid(userToChatId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const userToChat = await User.findById(userToChatId);
    if (!userToChat) {
      return res.status(404).json({ message: "User not found" });
    }

    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Number.isSafeInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 20;
    if (page > 10000) {
      return res.status(400).json({ message: "Page is outside the supported range" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    })
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error in getMessages controller:", error.message);
    res.status(500).json({
      message: process.env.NODE_ENV === "production" ? "Internal server error" : error.message,
    });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text: inputText, image } = req.body || {};
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    // Validate message content
    if (typeof inputText !== "undefined" && typeof inputText !== "string") {
      return res.status(400).json({ message: "Message text must be a string" });
    }
    const text = typeof inputText === "string" ? inputText.trim() : "";
    if (!text && !image) {
      return res.status(400).json({ message: "Message text or image is required" });
    }

    if (text.length > 5000) {
      return res.status(400).json({ message: "Messages must be 5000 characters or fewer" });
    }
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ message: "Invalid recipient ID" });
    }
    if (String(senderId) === receiverId) {
      return res.status(400).json({ message: "You cannot send a message to yourself" });
    }
    if (!(await User.exists({ _id: receiverId }))) {
      return res.status(404).json({ message: "Recipient not found" });
    }
    if (image && (typeof image !== "string" || !isAllowedImageDataUrl(image))) {
      return res.status(400).json({ message: "Use a PNG, JPEG, WebP, or GIF image no larger than 5 MB" });
    }

    let imageUrl;
    if (image) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(image);
        imageUrl = uploadResponse.secure_url;
      } catch (error) {
        console.error("Message image upload failed:", error.message);
        return res.status(500).json({
          message: process.env.NODE_ENV === "production" ? "Failed to upload image" : error.message,
        });
      }
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    await newMessage.save();

    io.to(getReceiverRoom(receiverId)).emit("newMessage", newMessage);

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessage controller:", error.message);
    res.status(500).json({
      message: process.env.NODE_ENV === "production" ? "Internal server error" : error.message,
    });
  }
};

const isAllowedImageDataUrl = (value) => {
  const match = /^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  return Boolean(match && Math.floor((match[2].length * 3) / 4) <= 5 * 1024 * 1024);
};
