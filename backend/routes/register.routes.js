import express from "express";
import {
  getRegistrationsDetailsByEvent,
  registerForEvent,
} from "./../controller/register.controller.js";

const registerRouter = express.Router();

// Public: Register for event
registerRouter.post("/event/:id", registerForEvent);

// Admin: Get all registrations for an event
export default registerRouter;
