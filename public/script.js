// Adresses de l'API (chemins relatifs : pas de localhost)
const CURRENT_URL = "/api/readings/current";
const LAST24_URL = "/api/readings/last24";
const FETCH_NOW_URL = "/api/readings/fetch-now";

// Éléments de la page
const temperatureEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const currentTimeEl = document.getElementById("currentTime");
const fetchBtn = document.getElementById("fetchBtn");
const message = document.getElementById("message");
const readingsBody = document.getElementById("readingsBody");
const emptyMessage = document.getElementById("emptyMessage");

// Affiche un message vert (succès) ou rouge (erreur)
function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "error" : "success";
}

// Date lisible à partir de la date reçue du serveur
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleString();
}

// 1. Afficher la mesure actuelle
async function loadCurrent() {
  try {
    const response = await fetch(CURRENT_URL);

    // Aucune mesure en base pour le moment
    if (response.status === 404) {
      temperatureEl.textContent = "--";
      humidityEl.textContent = "--";
      currentTimeEl.textContent = "No reading yet";
      return;
    }

    const reading = await response.json();
    temperatureEl.textContent = reading.temperature + " °C";
    humidityEl.textContent = reading.humidity + " %";
    currentTimeEl.textContent = "Measured on " + formatDate(reading.timestamp);
  } catch (err) {
    showMessage("Cannot reach the server.", true);
  }
}

// 2. Afficher les mesures des dernières 24 heures
async function loadLast24() {
  try {
    const response = await fetch(LAST24_URL);
    const readings = await response.json();

    readingsBody.innerHTML = "";
    emptyMessage.style.display = readings.length === 0 ? "block" : "none";

    readings.forEach(function (reading) {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(reading.timestamp);

      const tempCell = document.createElement("td");
      tempCell.textContent = reading.temperature;

      const humCell = document.createElement("td");
      humCell.textContent = reading.humidity;

      row.appendChild(dateCell);
      row.appendChild(tempCell);
      row.appendChild(humCell);
      readingsBody.appendChild(row);
    });
  } catch (err) {
    showMessage("Cannot reach the server.", true);
  }
}

// Rafraîchir toute la page
function refresh() {
  loadCurrent();
  loadLast24();
}

// 3. Bouton Fetch Now : POST puis rafraîchir
fetchBtn.addEventListener("click", async function () {
  fetchBtn.disabled = true;
  fetchBtn.textContent = "Fetching...";

  try {
    const response = await fetch(FETCH_NOW_URL, { method: "POST" });
    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message, true);
    } else {
      showMessage("New reading stored successfully.", false);
      refresh();
    }
  } catch (err) {
    showMessage("Cannot reach the server.", true);
  }

  fetchBtn.disabled = false;
  fetchBtn.textContent = "Fetch Now";
});

// Au chargement de la page, puis toutes les minutes
refresh();
setInterval(refresh, 60 * 1000);