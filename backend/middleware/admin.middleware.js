import jwt from "jsonwebtoken";

export const verifyAdmin = (req, res, next) => {
  try {
    const token = req.cookies.adminToken; // read cookie

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Not logged in as admin" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res
          .status(403)
          .json({ success: false, message: "Invalid or expired token" });
      }

      req.admin = decoded; // store admin info in request
      next();
    });
  } catch (error) {
    console.error("Admin Auth Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
