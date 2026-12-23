import express from "express";
import cors from "cors";
import { config } from "dotenv";
import { dbConnect } from "./lib/dbConnect";
import { compilerRouter } from "./routes/compilerRouter";
import { userRouter } from "./routes/userRouter";
import cookieParser from "cookie-parser";

config();

const app = express();
const PORT = process.env.PORT || 4000;
const allowedOrigins = ["http://localhost:5173", process.env.CLIENT_URL].filter(
  Boolean
) as string[];

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    credentials: true,
    origin: allowedOrigins,
  })
);

app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", service: "wd-compiler-server" });
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/compiler", compilerRouter);
app.use("/user", userRouter);

dbConnect();
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
