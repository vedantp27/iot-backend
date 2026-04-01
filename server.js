const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb+srv://iot-user:hello123@cluster0.2jpgc0d.mongodb.net/?appName=Cluster0");

// Schema
const SensorSchema = new mongoose.Schema({
    temperature: Number,
    humidity: Number,
    aqi: Number,
    location: String,
    timestamp: Number,
    alert: String
});

const Sensor = mongoose.model("Sensor", SensorSchema);

// 🔹 Analytics (Rule-Based)
function analyze(data) {
    if (data.aqi > 200) return "CRITICAL POLLUTION";
    if (data.temperature > 40) return "HIGH TEMP";
    return "NORMAL";
}

// 🔹 API to receive data
app.post("/data", async (req, res) => {
    const data = req.body;

    const alert = analyze(data);

    const newData = new Sensor({ ...data, alert });
    await newData.save();

    res.json({ message: "Stored", alert });
});

// 🔹 Get latest data
app.get("/latest", async (req, res) => {
    const data = await Sensor.find().sort({ timestamp: -1 }).limit(20);
    res.json(data);
});

app.listen(5000, () => console.log("Server running on port 5000"));