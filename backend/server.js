
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const articleRoutes = require("./routes/articleRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("My Blog Backend is running!");
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API is working!" });
});

// Connect MongoDB before API requests
let dbConnection;

app.use("/api", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      if (!dbConnection) {
        dbConnection = mongoose.connect(process.env.MONGO_URI).catch((err) => {
          dbConnection = null;
          throw err;
        });
      }

      await dbConnection;
    }

    next();
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/articles", articleRoutes);

// Local development
if (require.main === module) {
  app.listen(process.env.PORT || 5000, () => {
    console.log("Server running");
  });
}

// Required for Vercel
module.exports = app;
