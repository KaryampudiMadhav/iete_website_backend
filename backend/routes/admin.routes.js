import express from "express";
import { verifyAdmin } from "./../middleware/admin.middleware.js";
import { loginAdmin, logoutAdmin } from "../controller/admin.controller.js";
import {
  addEvent,
  deleteEvent,
  updateEvent,
} from "../controller/events.controller.js";
import {
  getEventStats,
  getRegistrationsDetailsByEvent,
} from "../controller/register.controller.js";
import { getMemberships } from "../controller/memebership.controller.js";

const adminRouter = express.Router();

// Admin login/logout
adminRouter.post("/login", loginAdmin);
adminRouter.post("/logout", logoutAdmin);
adminRouter.get("/all-memberships", verifyAdmin, getMemberships);
adminRouter.get("/events/stats/:eventId", verifyAdmin, getEventStats);
adminRouter.post("/add-events", verifyAdmin, addEvent);
adminRouter.delete("/events/:id", verifyAdmin, deleteEvent);
adminRouter.put("/events/:id", verifyAdmin, updateEvent);

adminRouter.get(
  "/registrations/:eventId",
  verifyAdmin,
  getRegistrationsDetailsByEvent
);

export default adminRouter;
