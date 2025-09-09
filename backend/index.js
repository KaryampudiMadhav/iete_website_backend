import express from "express";
import { connectDB } from "./config/DbConnection";
import cookieParser from "cookie-parser";
import eventsRouter from "./routes/events.routes";
import registerRouter from "./routes/register.routes";
import adminRouter from "./routes/admin.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/events", eventsRouter);
app.use("/api/register", registerRouter);
app.use("/api/admin", adminRouter);
const port = process.env.PORT || 5000;

app.listen(port, () => {
  connectDB();
  console.log(`Server is running on port ${port}`);
});
