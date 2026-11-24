
/* =========================================
   CAMPUSWEATHER - CITY WEATHER SEARCH
   API: Open-Meteo
========================================= */

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const buttonText = document.getElementById("buttonText");
const clearButton = document.getElementById("clearButton");

const statusDiv = document.getElementById("weatherStatus");
const resultDiv = document.getElementById("weatherResult");

/* =========================================
   WEATHER CONDITIONS
   WMO Weather interpretation codes
========================================= */

function getWeatherInfo(code, isDay) {

    const conditions = {
        0: {
            description: "Ciel dégagé",
            icon: isDay ? "☀️" : "🌙"
        },
        1: {
            description: "Principalement dégagé",
            icon: isDay ? "🌤️" : "🌙"
        },
        2: {
            description: "Partiellement nuageux",
            icon: "⛅"
        },
        3: {
            description: "Couvert",
            icon: "☁️"
        },
        45: {
            description: "Brouillard",
            icon: "🌫️"
        },
        48: {
            description: "Brouillard givrant",
            icon: "🌫️"
        },
        51: {
            description: "Bruine légère",
            icon: "🌦️"
        },
        53: {
            description: "Bruine modérée",
            icon: "🌦️"
        },
        55: {
            description: "Bruine dense",
            icon: "🌧️"
        },
        56: {
            description: "Bruine verglaçante légère",
            icon: "🌧️"
        },
        57: {
            description: "Bruine verglaçante dense",
            icon: "🌧️"
        },
        61: {
            description: "Pluie faible",
            icon: "🌦️"
        },
        63: {
            description: "Pluie modérée",
            icon: "🌧️"
        },
        65: {
            description: "Pluie forte",
            icon: "🌧️"
        },
        66: {
            description: "Pluie verglaçante légère",
            icon: "🌧️"
        },
        67: {
            description: "Pluie verglaçante forte",
            icon: "🌧️"
        },
        71: {
            description: "Neige faible",
            icon: "🌨️"
        },
        73: {
            description: "Neige modérée",
            icon: "❄️"
        },
        75: {
            description: "Neige forte",
            icon: "❄️"
        },
        77: {
            description: "Grains de neige",
            icon: "🌨️"
        },
        80: {
            description: "Averses faibles",
            icon: "🌦️"
        },
        81: {
            description: "Averses modérées",
            icon: "🌧️"
        },
        82: {
            description: "Averses violentes",
            icon: "⛈️"
        },
        85: {
            description: "Averses de neige",
            icon: "🌨️"
        },
        86: {
            description: "Fortes averses de neige",
            icon: "❄️"
        },
        95: {
            description: "Orage",
            icon: "⛈️"
        },
        96: {
            description: "Orage avec grêle légère",
            icon: "⛈️"
        },
        99: {
            description: "Orage avec forte grêle",
            icon: "⛈️"
        }
    };

    return conditions[code] || {
        description: "Conditions inconnues",
        icon: "🌡️"
    };
}

/* =========================================
   STATUS MANAGEMENT
========================================= */

function showStatus(message, type = "info") {

    statusDiv.textContent = message;
    statusDiv.className = `weather-status ${type}`;
    statusDiv.hidden = false;
}

function hideStatus() {

    statusDiv.hidden = true;
    statusDiv.textContent = "";
}

/* =========================================
   LOADING MANAGEMENT
========================================= */

function setLoading(isLoading) {

    searchButton.disabled = isLoading;
    cityInput.disabled = isLoading;

    buttonText.textContent = isLoading
        ? "Recherche..."
        : "Rechercher";

    searchButton.setAttribute("aria-busy", String(isLoading));
}

/* =========================================
   FORMAT HELPERS
========================================= */

function formatValue(value, decimals = 0) {

    if (value === null || value === undefined || !Number.isFinite(Number(value))) {
        return "--";
    }

    return Number(value).toFixed(decimals);
}

function getWindDirection(degrees) {

    if (!Number.isFinite(Number(degrees))) {
        return "--";
    }

    const directions = [
        "Nord",
        "Nord-Est",
        "Est",
        "Sud-Est",
        "Sud",
        "Sud-Ouest",
        "Ouest",
        "Nord-Ouest"
    ];

    const index = Math.round(Number(degrees) / 45) % 8;

    return directions[index];
}

function formatDate(dateString) {

    if (!dateString) {
        return "--";
    }

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "--";
    }

    return new Intl.DateTimeFormat("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}

/* =========================================
   CITY GEOCODING
========================================= */

async function getCityCoordinates(city) {

    const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
        name: city,
        count: "5",
        language: "fr",
        format: "json"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Impossible de rechercher cette ville.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error(
            "Ville introuvable. Vérifiez son nom et réessayez."
        );
    }

    return data.results[0];
}

/* =========================================
   FETCH CURRENT WEATHER
========================================= */

async function getCurrentWeather(latitude, longitude) {

    const url = new URL(
        "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "precipitation",
            "weather_code",
            "wind_speed_10m",
            "wind_direction_10m"
        ].join(","),
        timezone: "auto"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(
            "Impossible de récupérer les données météorologiques."
        );
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Les données météo sont indisponibles.");
    }

    return data;
}

/* =========================================
   DISPLAY WEATHER
========================================= */

function displayWeather(city, weatherData) {

    const current = weatherData.current;
    const info = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    // Location
    document.getElementById("cityName").textContent = city.name;

    const locationDetails = [
        city.admin1,
        city.country
    ].filter(Boolean);

    document.getElementById("cityDetails").textContent =
        [...new Set(locationDetails)].join(", ") || "Localisation disponible";

    // Date
    document.getElementById("weatherDate").textContent =
        formatDate(current.time);

    // Temperature
    document.getElementById("temperature").textContent =
        formatValue(current.temperature_2m);

    document.getElementById("feelsLike").textContent =
        `${formatValue(current.apparent_temperature)} °C`;

    // Weather conditions
    document.getElementById("weatherIcon").textContent = info.icon;

    document.getElementById("weatherDescription").textContent =
        info.description;

    // Weather details
    document.getElementById("windSpeed").textContent =
        `${formatValue(current.wind_speed_10m)} km/h`;

    document.getElementById("windDirection").textContent =
        getWindDirection(current.wind_direction_10m);

    document.getElementById("humidity").textContent =
        `${formatValue(current.relative_humidity_2m)} %`;

    document.getElementById("precipitation").textContent =
        `${formatValue(current.precipitation, 1)} mm`;

    // Display result
    resultDiv.hidden = false;
}

/* =========================================
   MAIN SEARCH FUNCTION
========================================= */

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        showStatus(
            "Veuillez entrer le nom d'une ville avant de rechercher.",
            "error"
        );

        cityInput.focus();
        return;
    }

    hideStatus();
    resultDiv.hidden = true;

    setLoading(true);

    showStatus(
        "Recherche de la ville et récupération des données météo...",
        "loading"
    );

    try {

        // Step 1: Find city coordinates
        const cityData = await getCityCoordinates(city);

        // Step 2: Retrieve weather information
        const weatherData = await getCurrentWeather(
            cityData.latitude,
            cityData.longitude
        );

        // Step 3: Display weather
        displayWeather(cityData, weatherData);

        hideStatus();

        showStatus(
            "Les conditions météorologiques ont été récupérées avec succès.",
            "info"
        );

        // Scroll to result
        resultDiv.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("CampusWeather Error:", error);

        resultDiv.hidden = true;

        showStatus(
            error.message || "Une erreur inattendue est survenue. Réessayez.",
            "error"
        );

    } finally {

        setLoading(false);
    }
}

/* =========================================
   EVENTS
========================================= */

// Submit form
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();
    getWeather();

});

// Clear input
clearButton.addEventListener("click", function() {

    cityInput.value = "";

    clearButton.hidden = true;

    hideStatus();

    resultDiv.hidden = true;

    cityInput.focus();

});

// Show / hide clear button
cityInput.addEventListener("input", function() {

    clearButton.hidden = cityInput.value.length === 0;

});
