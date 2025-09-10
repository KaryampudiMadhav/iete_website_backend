import express from "express";
import {
  getAllEvents,
  getCompletedEvents,
  getEventById,
  getUpcomingEvents,
} from "../controller/events.controller.js";

const eventsRouter = express.Router();

eventsRouter.get("/upcoming", getUpcomingEvents);
eventsRouter.get("/completed", getCompletedEvents);
eventsRouter.get("/all-events", getAllEvents);
// Public: Get single event details
eventsRouter.get("/:id", getEventById);

export default eventsRouter;
