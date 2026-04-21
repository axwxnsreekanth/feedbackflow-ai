const express = require("express");
const { connectDB } = require("./src/config/db");
const feedbackRoutes = require("./routes/feedbackRoutes");
const authRoutes=require("./routes/authRoutes")
const cors = require("cors");


const app = express();

app.use(express.json());
app.use(cors());

// connect DB
connectDB();

// routes
app.use("/api", feedbackRoutes);
app.use("/api/auth", authRoutes);

// test route
app.get("/", (req, res) => {
  res.send("Backend running");
});

app.listen(8080, () => {
  console.log("Server running on port 8080");
});