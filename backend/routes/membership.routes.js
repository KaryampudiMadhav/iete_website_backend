import express from "express";
import { verifyAdmin } from "./../middleware/admin.middleware";
import {
  getMemberships,
  registerMembership,
} from "./../controller/memebership.controller";

const memberShipRoutes = express.Router();

// Register for membership (Authenticated User)
memberShipRoutes.post("/register", registerMembership);

// Get logged-in user's membership details
memberShipRoutes.get("/me", verifyAdmin, getMemberships);

export default memberShipRoutes;
