import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { FRONTEND_URL } from "./config.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.get("/", (req, res) => {
  res.send("hello from backend");
});

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

app.use(cookieParser());

app.use("/public", express.static("public"));

app.use("/api/auth", authRoutes);

export default app;
