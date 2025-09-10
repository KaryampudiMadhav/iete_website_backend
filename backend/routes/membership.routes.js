import express from "express";
import { verifyAdmin } from "./../middleware/admin.middleware.js";
import {
  getMemberships,
  registerMembership,
  verifyMembership,
} from "./../controller/memebership.controller.js";

const memberShipRoutes = express.Router();

// Register for membership (Authenticated User)
memberShipRoutes.post("/register", registerMembership);

memberShipRoutes.get("/", verifyAdmin, getMemberships);

memberShipRoutes.get("/verify/:email/:eventId", verifyAdmin, verifyMembership);
// Get logged-in user's membership details

export default memberShipRoutes;
