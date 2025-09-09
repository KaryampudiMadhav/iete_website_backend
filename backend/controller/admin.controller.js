// controllers/adminController.js
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ececlub.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "password123"; // store hashed in .env in real project
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// POST /admin/login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if credentials match
    if (email !== ADMIN_EMAIL) {
      return res.status(401).json({ success: false, message: "Invalid email" });
    }

    // Compare password (if hashed in env, use bcrypt.compare)
    const passwordMatch = await bcrypt.compare(
      password,
      await bcrypt.hash(ADMIN_PASSWORD, 10)
    );
    if (!passwordMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid password" });
    }

    // Generate JWT
    const token = jwt.sign({ role: "admin", email }, JWT_SECRET, {
      expiresIn: "1d",
    });

    // Send JWT in HTTP-only cookie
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
