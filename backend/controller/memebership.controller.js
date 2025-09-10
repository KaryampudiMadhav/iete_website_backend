import { Membership } from "./../models/membership.model.js";
import cloudinary from "../cloudinary/cloudinary.config.js";
import { Event } from "../models/events.model.js";
import { Registration } from "../models/register.model.js";
export const registerMembership = async (req, res) => {
  try {
    const {
      name,
      registerNo,
      branch,
      yearOfStudy,
      email,
      phone,
      tid,
      price,
      screenShot,
    } = req.body;

    // Or if you send base64 string: const screenshotBase64 = req.body.screenshot;

    // Validate required fields
    if (
      !name ||
      !registerNo ||
      !branch ||
      !yearOfStudy ||
      !email ||
      !phone ||
      !tid ||
      !price ||
      !screenShot
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if already registered
    const existing = await Membership.findOne({
      $or: [{ registerNo }, { email }, { tid }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Membership already exists for this registerNo, email, or UID",
      });
    }

    // Upload screenshot to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(screenShot, {
      folder: "membership_screenshots",
      resource_type: "image",
    });

    // Create new membership with Cloudinary secure_url
    const membership = new Membership({
      name,
      registerNo,
      branch,
      yearOfStudy,
      email,
      phone,
      tid,
      price,
      screenShot: uploadResult.secure_url, // store secure_url
    });

    await membership.save();

    res.status(201).json({
      success: true,
      message: "Membership registered successfully",
      membership,
    });
  } catch (error) {
    console.error("Membership Registration Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc Get all memberships (for admin)

export const getMemberships = async (req, res) => {
  try {
    if (!req.admin) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    // --- We will run two database queries in parallel for efficiency ---

    // Query 1: Use aggregation to calculate statistics directly in the database
    const statsPromise = Membership.aggregate([
      {
        $group: {
          _id: null, // Group all documents into a single result
          totalMemberships: { $sum: 1 }, // Count the total number of documents
          totalPrice: { $sum: "$price" }, // Sum the 'price' field of all documents
        },
      },
    ]);

    // Query 2: Get the full list of memberships, sorted by creation date
    const membershipsPromise = Membership.find({}).sort({ createdAt: -1 });

    // --- Wait for both queries to complete ---
    const [statsResult, memberships] = await Promise.all([
      statsPromise,
      membershipsPromise,
    ]);

    // Combine the results into a single response object
    const response = {
      success: true,
      totalMemberships: statsResult[0]?.totalMemberships || 0,
      totalPrice: statsResult[0]?.totalPrice || 0,
      memberships: memberships,
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("Get Memberships Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyMembership = async (req, res) => {
  try {
    const { membershipEmail, eventId } = req.params;

    // 1️⃣ Find the membership by its unique Register No. or Email (more user-friendly than _id)
    const membership = await Membership.findOne({
      email: membershipEmail,
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        isValid: false,
        message: "Membership not found with the provided ID or Email.",
      });
    }

    // 2️⃣ Check if the event exists (important sanity check)
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        isValid: false,
        message: "Event not found.",
      });
    }

    // 3️⃣ CRUCIAL: Check if this membership has already been used for this specific event
    const existingRedemption = await Registration.findOne({
      event: eventId,
      membershipEmail: membership._id, // Look for a registration linking this member to this event
    });

    if (existingRedemption) {
      return res.status(409).json({
        // 409 Conflict is a good status code here
        success: false,
        isValid: false,
        message: "This membership has already been redeemed for this event.",
      });
    }

    // ✅ If all checks pass, the membership is valid for this event
    res.status(200).json({
      success: true,
      isValid: true,
      message: "Membership is valid for this event.",
      membership: {
        // Send back useful details to pre-fill the form
        name: membership.name,
        email: membership.email,
        registerNo: membership.registerNo,
        phone: membership.phone,
      },
    });
  } catch (error) {
    console.error("Verify Membership Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
