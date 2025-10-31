import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoutes from "./api/routes/userRoutes.js";
import globalErrorHandler from "./api/middlewares/globalErrorHandler.js";
import config from "./config/config.js";

const app = express();

app.use(
  cors({
    origin: config.frontendUrl || process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/users", userRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "welcome Backend.",
  });
});

app.use(globalErrorHandler);

export default app;
