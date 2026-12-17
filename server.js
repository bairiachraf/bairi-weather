// 1. Importer les modules
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();

// Adresse de MongoDB et port : valeurs du serveur en ligne si elles existent,
// sinon valeurs locales (utile pour le déploiement à l'étape 8)
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";
const PORT = process.env.PORT || 3000;

// Récupère la météo et l'enregistre (utilisé par la collecte automatique)
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log("Reading stored: " + data.temperature + " C, " + data.humidity + " %");
  } catch (err) {
    console.log("Automatic collection failed:", err.message);
  }
}

// 2. Se connecter à la base de données WeatherDB
mongoose
  .connect(MONGODB_URI)
  .then(async function () {
    console.log("Connected to MongoDB");
    // Si la base est vide, on enregistre une première mesure
    const count = await Reading.countDocuments();
    if (count === 0) {
      await fetchAndStore();
    }
  })
  .catch(function (err) {
    console.log("MongoDB connection error:", err.message);
  });

// 3. Activer la lecture du JSON
app.use(express.json());

// 4. Servir le frontend (dossier public)
app.use(express.static(path.join(__dirname, "public")));

// 5. Monter les routes sous /api
app.use("/api", readingRoutes);

// 6. Collecte automatique : une nouvelle mesure toutes les heures
setInterval(fetchAndStore, 60 * 60 * 1000);

// 7. Démarrer le serveur
app.listen(PORT, function () {
  console.log("Server running at http://localhost:" + PORT);
});