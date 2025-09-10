import cloudinary from "./../cloudinary/cloudinary.config.js";
import { Event } from "./../models/events.model.js";

// @desc Add new event (Admin only)
export const addEvent = async (req, res) => {
  try {
    // Extra protection
    if (!req.admin) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const {
      title,
      description,
      date,
      location,
      price,
      imageUrl,
      expiresAt,
      memberPrice,
      normalPrice,
    } = req.body;

    if (
      !title ||
      !description ||
      !date ||
      !location ||
      !price ||
      !imageUrl ||
      !expiresAt ||
      !memberPrice ||
      !normalPrice
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields including imageUrl are required",
      });
    }

    // Check if event already exists on same date
    const existingEvent = await Event.findOne({
      title: title,
      date: new Date(date),
    });

    if (existingEvent) {
      return res.status(409).json({
        success: false,
        message: "An event with this title and date already exists",
      });
    }

    // Upload image to Cloudinary from URL
    const uploadResult = await cloudinary.uploader.upload(imageUrl, {
      folder: "ece_events",
    });

    const event = new Event({
      title,
      description,
      date,
      location,
      price,
      expiresAt,
      memberPrice,
      normalPrice,
      image: uploadResult.secure_url, // Cloudinary secure URL
    });

    await event.save();

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Add Event Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getUpcomingEvents = async (req, res) => {
  try {
    const today = new Date();

    // Fetch all events first
    const events = await Event.find().sort({ date: 1 });

    // Filter events where the date is >= today
    const upcomingEvents = events.filter((event) => {
      const eventDate = new Date(event.date); // convert string to Date
      return eventDate >= today;
    });

    res.status(200).json({ success: true, events: upcomingEvents });
  } catch (error) {
    console.error("Get Upcoming Events Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getCompletedEvents = async (req, res) => {
  try {
    const today = new Date();

    // Fetch all events first
    const events = await Event.find().sort({ date: 1 });

    // Filter events where the date is >= today
    const completedEvents = events.filter((event) => {
      const eventDate = new Date(event.date); // convert string to Date
      return eventDate <= today;
    });

    res.status(200).json({ success: true, events: completedEvents });
  } catch (error) {
    console.error("Get Upcoming Events Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
// @desc Get single event details (Public)
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    res.status(200).json({ success: true, event });
  } catch (error) {
    console.error("Get Event Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc Delete an event (Admin only)
export const deleteEvent = async (req, res) => {
  try {
    // Extra protection
    if (!req.admin) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete Event Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateEvent = async (req, res) => {
  try {
    // Extra protection
    if (!req.admin) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { title, description, date, location, price, imageUrl } = req.body;

    if (!title || !description || !date || !location || !price || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: "All fields including imageUrl are required",
      });
    }

    // Check if event exists
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    // Update event details
    event.title = title;
    event.description = description;
    event.date = date;
    event.location = location;
    event.price = price;

    // If a new image URL is provided, upload it to Cloudinary
    if (imageUrl) {
      const uploadResult = await cloudinary.uploader.upload(imageUrl, {
        folder: "ece_events",
      });
      event.image = uploadResult.secure_url; // Update image URL
    }

    await event.save();

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Update Event Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({});
    res.status(200).json({ event: events });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
