import express from "express";
import {
  getRegistrationsByEvent,
  registerForEvent,
} from "./../controller/register.controller.js";

const registerRouter = express.Router();

// Public: Register for event
registerRouter.post("/register/:id", registerForEvent);

// Admin: Get all registrations for an event
registerRouter.get("/:eventId", getRegistrationsByEvent);

export default registerRouter;
