const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Cluster Connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
};

const dbMain = mongoose.connection;
const dbHttp = mongoose.connection.useDb('DevAtlas_HTTP');

module.exports = { connectDB, dbMain, dbHttp };
