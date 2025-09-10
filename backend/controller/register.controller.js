import { Event } from "../models/events.model.js";
import { Registration } from "./../models/register.model.js";
import mongoose from "mongoose";

export const registerForEvent = async (req, res) => {
  const { id: eventId } = req.params;

  try {
    const {
      screenShot,
      name,
      registerNo,
      branch,
      yearOfStudy,
      email,
      phone,
      tid,
    } = req.body;

    // (All the initial validation code remains the same...)
    const requiredFields = {
      screenShot,
      name,
      registerNo,
      branch,
      yearOfStudy,
      email,
      phone,
      tid,
    };
    for (const [key, value] of Object.entries(requiredFields)) {
      if (!value) {
        return res.status(400).json({
          success: false,
          message: `Field '${key}' is required.`,
        });
      }
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (new Date(event.expiresAt) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Sorry, the registration period for this event has closed.",
      });
    }

    const existingRegistration = await Registration.findOne({
      $or: [
        { event: eventId, email: email.toLowerCase() },
        { event: eventId, registerNo: registerNo },
        { tid: tid },
      ],
    });

    // ✅ CORRECTED LOGIC: Check the reason for the duplicate
    if (existingRegistration) {
      // First, check if the duplicate is for the SAME event.
      // The .equals() method is the correct way to compare MongoDB ObjectIDs.
      if (existingRegistration.event.equals(eventId)) {
        return res.status(409).json({
          success: false,
          message: "You have already registered for this event.",
        });
      }

      // If the event IDs don't match, the duplicate must be the TID.
      if (existingRegistration.tid === tid) {
        return res.status(409).json({
          success: false,
          message:
            "This transaction ID (TID) has already been used for another registration.",
        });
      }
    }

    // If all checks pass, create and save the new registration
    const registration = new Registration({
      event: eventId,
      screenShot,
      name,
      registerNo,
      branch,
      yearOfStudy,
      email: email.toLowerCase(),
      phone,
      tid,
    });

    await registration.save();

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      registration,
    });
  } catch (error) {
    console.error("Register Event Error:", error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A registration with this Register No. or TID already exists.",
      });
    }
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getRegistrationsDetailsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const registrations = await Registration.find({ event: eventId })
      .populate("event", "title")
      .sort({ registeredAt: -1 });

    if (!registrations) {
      return res.status(404).json({
        success: false,
        message: "No registrations found for this event",
      });
    }

    res.status(200).json({ success: true, registrations });
  } catch (error) {
    console.error("Get Registrations Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getEventStats = async (req, res) => {
  try {
    const { eventId } = req.params;

    // First, check if the event actually exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    // Use MongoDB Aggregation to calculate stats efficiently
    const stats = await Registration.aggregate([
      // Stage 1: Filter registrations for the specific event
      {
        $match: { event: new mongoose.Types.ObjectId(eventId) },
      },
      // Stage 2: Group all matching registrations and calculate stats
      {
        $group: {
          _id: "$event", // Group by the event ID
          totalRegistrations: { $sum: 1 }, // Count every registration in the group

          // Calculate member vs normal registrations
          memberRegistrations: {
            $sum: { $cond: [{ $ifNull: ["$membershipEmail", false] }, 1, 0] },
          },
          normalRegistrations: {
            $sum: { $cond: [{ $ifNull: ["$membershipEmail", false] }, 0, 1] },
          },
        },
      },
    ]);

    // The result of the aggregation is an array. If no registrations, it's empty.
    if (stats.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          eventId: event._id,
          eventTitle: event.title,
          totalRegistrations: 0,
          memberRegistrations: 0,
          normalRegistrations: 0,
          totalAmount: 0,
        },
      });
    }

    const registrationStats = stats[0];

    // Calculate the total amount based on the counts and event prices
    const totalAmount =
      registrationStats.memberRegistrations * event.memberPrice +
      registrationStats.normalRegistrations * event.normalPrice;

    // Combine all stats into a final response object
    const finalStats = {
      eventId: event._id,
      eventTitle: event.title,
      totalRegistrations: registrationStats.totalRegistrations,
      memberRegistrations: registrationStats.memberRegistrations,
      normalRegistrations: registrationStats.normalRegistrations,
      totalAmount: totalAmount,
    };

    res.status(200).json({ success: true, stats: finalStats });
  } catch (error) {
    console.error("Get Event Stats Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
