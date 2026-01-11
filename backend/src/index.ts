import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import tasksRouter from "./routes/tasks";


const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/tasks", tasksRouter);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
