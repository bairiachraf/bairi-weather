const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// POST /readings/fetch-now : récupérer la météo et l'enregistrer
router.post("/readings/fetch-now", async function (req, res) {
  try {
    const data = await fetchWeather();
    const reading = await Reading.create(data);
    res.status(201).json(reading);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not fetch or store the reading" });
  }
});

// GET /readings/current : la dernière mesure
router.get("/readings/current", async function (req, res) {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    if (!reading) {
      return res.status(404).json({ message: "No readings yet" });
    }
    res.json(reading);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /readings/last24 : les mesures des dernières 24 heures
router.get("/readings/last24", async function (req, res) {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } })
      .sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /readings : toutes les mesures
router.get("/readings", async function (req, res) {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /readings/:id : supprimer une mesure
router.delete("/readings/:id", async function (req, res) {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);
    if (!reading) {
      return res.status(404).json({ message: "Reading not found" });
    }
    res.json({ message: "Reading deleted" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid reading ID" });
    }
    console.log(err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;