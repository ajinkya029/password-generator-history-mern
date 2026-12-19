import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import historyRoutes from "./routes/history.js";
const app = express(),
  PORT = process.env.PORT || 5000;
const here = path.dirname(fileURLToPath(import.meta.url));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN?.split(",") || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "20kb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/history", historyRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Server error." });
});
const dist = path.resolve(here, "../../client/dist");
app.use(express.static(dist));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/"))
    return res.status(404).json({ message: "Not found" });
  res.sendFile(path.join(dist, "index.html"), (e) => {
    if (e) res.status(404).send("Build the client first.");
  });
});
mongoose
  .connect(
    process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/password_generator_history",
  )
  .then(() =>
    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`)),
  )
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
