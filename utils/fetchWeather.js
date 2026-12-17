const axios = require("axios");

// API principale : Open-Meteo (Alger : latitude 36.75, longitude 3.06)
const OPEN_METEO_URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=36.75&longitude=3.06" +
  "&current=temperature_2m,relative_humidity_2m";

// API de secours : MET Norway (mêmes coordonnées)
const MET_NO_URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/compact" +
  "?lat=36.75&lon=3.06";

// Appel à Open-Meteo
async function fromOpenMeteo() {
  const response = await axios.get(OPEN_METEO_URL, { timeout: 10000 });
  const current = response.data.current;
  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m
  };
}

// Appel à MET Norway (demande un User-Agent qui identifie l'application)
async function fromMetNo() {
  const response = await axios.get(MET_NO_URL, {
    timeout: 10000,
    headers: {
      "User-Agent": "bairi-weather-app (student project; github.com/bairiachraf/bairi-weather)"
    }
  });
  const details = response.data.properties.timeseries[0].data.instant.details;
  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity
  };
}

// Renvoie { temperature, humidity, timestamp }
async function fetchWeather() {
  let data;
  try {
    data = await fromOpenMeteo();
  } catch (err) {
    console.log("Open-Meteo failed (" + err.message + "), trying MET Norway...");
    data = await fromMetNo();
  }

  return {
    temperature: data.temperature,
    humidity: data.humidity,
    timestamp: new Date()
  };
}

module.exports = fetchWeather;