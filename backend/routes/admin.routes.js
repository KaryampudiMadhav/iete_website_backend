import express from "express";
import { verifyAdmin } from "./../middleware/admin.middleware";
import { loginAdmin, logoutAdmin } from "../controller/admin.controller";
import { addEvent, deleteEvent } from "../controller/events.controller";
import { getRegistrationsByEvent } from "../controller/register.controller.js";

const adminRouter = express.Router();

// Admin login/logout
adminRouter.post("/login", loginAdmin);
adminRouter.post("/logout", logoutAdmin);

// Protected routes
adminRouter.post("/events", verifyAdmin, addEvent);
adminRouter.delete("/events/:id", verifyAdmin, deleteEvent);
adminRouter.get(
  "/registrations/:eventId",
  verifyAdmin,
  getRegistrationsByEvent
);

export default adminRouter;
