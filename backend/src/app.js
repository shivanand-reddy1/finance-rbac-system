const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const authRoutes = require("./routes/auth.routes");
const accessRoutes = require("./routes/access.routes");
const recordRoutes = require("./routes/record.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const userRoutes = require("./routes/user.routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());

const corsOrigins = Array.from(
  new Set(
    [
      ...(process.env.CORS_ORIGIN || "").split(","),
      process.env.CLIENT_URL || "",
      "http://localhost:5173",
    ]
      .map((origin) => origin.trim())
      .filter(Boolean),
  ),
);
const allowedOrigins = new Set(corsOrigins);
const localhostPattern = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (!allowedOrigins.size) return true;
  if (allowedOrigins.has(origin)) return true;

  // Allow local dev host variants (localhost/127.0.0.1 with any port).
  if (process.env.NODE_ENV !== "production" && localhostPattern.test(origin)) {
    return true;
  }

  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      // Return false instead of throwing, so disallowed origins don't become 500 errors.
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
