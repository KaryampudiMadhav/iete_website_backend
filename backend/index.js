import express from "express";
import { connectDB } from "./config/DbConnection.js";
import cookieParser from "cookie-parser";
import eventsRouter from "./routes/events.routes.js";
import registerRouter from "./routes/register.routes.js";
import adminRouter from "./routes/admin.routes.js";
import cors from "cors";
import memberShipRoutes from "./routes/membership.routes.js";
import dotenv from "dotenv";
dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
app.use(cookieParser());

app.use("/api/events", eventsRouter);
app.use("/api/register", registerRouter);
app.use("/api/admin", adminRouter);
app.use("/api/memberships", memberShipRoutes);
const port = process.env.PORT || 5000;

app.listen(port, () => {
  connectDB();
  console.log(`Server is running on port ${port}`);
});
