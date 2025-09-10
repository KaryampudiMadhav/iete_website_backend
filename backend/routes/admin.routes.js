import express from "express";
import { verifyAdmin } from "./../middleware/admin.middleware.js";
import { loginAdmin, logoutAdmin } from "../controller/admin.controller.js";
import {
  addEvent,
  deleteEvent,
  updateEvent,
} from "../controller/events.controller.js";
import { getRegistrationsByEvent } from "../controller/register.controller.js";

const adminRouter = express.Router();

// Admin login/logout
adminRouter.post("/login", loginAdmin);
adminRouter.post("/logout", logoutAdmin);

// Protected routes

adminRouter.post("/events", verifyAdmin, addEvent);
adminRouter.delete("/events/:id", verifyAdmin, deleteEvent);
adminRouter.put("/events/:id", verifyAdmin, updateEvent);
adminRouter.get(
  "/registrations/:eventId",
  verifyAdmin,
  getRegistrationsByEvent
);

export default adminRouter;
