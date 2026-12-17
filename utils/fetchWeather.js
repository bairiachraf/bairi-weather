const axios = require("axios");

// Open-Meteo : Alger (latitude 36.75, longitude 3.06)
// "current" donne directement la température et l'humidité actuelles
const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=36.75&longitude=3.06" +
  "&current=temperature_2m,relative_humidity_2m";

// Appelle l'API météo et renvoie { temperature, humidity, timestamp }
async function fetchWeather() {
  const response = await axios.get(WEATHER_URL);
  const current = response.data.current;

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    timestamp: new Date()
  };
}

module.exports = fetchWeather;