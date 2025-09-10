import { Membership } from "./../models/membership.model.js";

// @desc Register a new membership
export const registerMembership = async (req, res) => {
  try {
    const { name, registerNo, branch, yearOfStudy, email, phone, uid, price } =
      req.body;

    // Validate required fields
    if (
      !name ||
      !registerNo ||
      !branch ||
      !yearOfStudy ||
      !email ||
      !phone ||
      !uid ||
      !price
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check if already registered
    const existing = await Membership.findOne({
      $or: [{ registerNo }, { email }, { uid }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Membership already exists for this registerNo, email, or UID",
      });
    }

    // Create new membership
    const membership = new Membership({
      name,
      registerNo,
      branch,
      yearOfStudy,
      email,
      phone,
      uid,
      price,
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
    const memberships = await Membership.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, memberships });
  } catch (error) {
    console.error("Get Memberships Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
