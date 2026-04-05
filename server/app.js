require("dotenv").config();
const express = require("express");
const connectDB = require("./src/config/db");

const app = express();

connectDB();

app.use(express.json());

// Routes
app.use("/auth", require("./src/routes/auth"));
app.use("/users", require("./src/routes/users"));
app.use("/records", require("./src/routes/records"));
app.use("/dashboard", require("./src/routes/dashboard"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));