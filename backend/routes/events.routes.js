import express from "express";
import {
  getUpcomingEvents,
  getEventById,
} from "../controllers/eventController.js";
import { unregisterFromEvent } from "../controller/events.controller.js";

const eventsRouter = express.Router();

eventsRouter.get("/upcoming", getUpcomingEvents);

// Public: Get single event details
eventsRouter.get("/:id", getEventById);

// Admin: Delete event

export default eventsRouter;
