// controllers/adminController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Admin } from "../models/admin.model.js";

// POST /admin/login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const isOk = await Admin.findOne({ email: email });
    if (!isOk) {
      return res.status(401).json({ success: false, message: "Invalid email" });
    }

    // Compare hashed password from env
    const passwordMatch = await bcrypt.compare(password, isOk.password);
    if (!passwordMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign({ role: "admin", email }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Send token in HTTP-only cookie
    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    return res.json({ success: true, message: "Admin logged in successfully" });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /admin/logout
export const logoutAdmin = (req, res) => {
  try {
    res.clearCookie("adminToken", { httpOnly: true, sameSite: "strict" });
    res.json({ success: true, message: "Admin logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
