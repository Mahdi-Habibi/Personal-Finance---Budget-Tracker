import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.js";
import transactionsRouter from "./routes/transactions.js";
import goalsRouter from "./routes/goals.js";
import analyticsRouter from "./routes/analytics.js";

const app = express();

app.use(
  cors({
    origin: config.clientOrigin === "*" ? true : config.clientOrigin,
    credentials: true,
  })
);
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/analytics", analyticsRouter);

app.use(errorHandler);

export default app;
