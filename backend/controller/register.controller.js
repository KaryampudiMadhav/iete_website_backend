import { Event } from "../models/events.model.js";
import { Registration } from "./../models/register.model.js";

// @desc Register for an event
export const registerForEvent = async (req, res) => {
  try {
    const { eventId, name, section, email, phone } = req.body;

    // 1️⃣ Check all fields
    if (!eventId || !name || !section || !email || !phone) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    // 2️⃣ Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    // 3️⃣ Check if event expired
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Registration closed. Event expired.",
      });
    }

    // 4️⃣ Check if user already registered for the event
    const alreadyRegistered = await Registration.findOne({
      event: eventId,
      email: email.toLowerCase(),
    });
    if (alreadyRegistered) {
      return res.status(409).json({
        success: false,
        message: "You have already registered for this event",
      });
    }

    // 5️⃣ Save registration
    const registration = new Registration({
      event: eventId,
      name,
      section,
      email: email.toLowerCase(),
      phone,
    });

    await registration.save();

    res.status(201).json({
      success: true,
      message: "Registration successful",
      registration,
    });
  } catch (error) {
    console.error("Register Event Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc Get all registrations for an event (Admin only)
export const getRegistrationsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const registrations = await Registration.find({ event: eventId }).sort({
      createdAt: -1,
    });

    res.status(200).json({ success: true, registrations });
  } catch (error) {
    console.error("Get Registrations Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
