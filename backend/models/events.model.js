// models/Event.js
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  date: {
    // Event date
    type: Date,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  normalPrice: {
    type: Number,
    required: true,
  },
  memberPrice: {
    type: Number,
    required: true,
  },
  organizedBy: {
    type: String,
    default: "admin",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
});

export const Event = mongoose.model("Event", eventSchema);
