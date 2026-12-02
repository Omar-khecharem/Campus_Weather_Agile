(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function showStatus(message, type) {
        var status = byId("weatherStatus");
        if (!status) return;
        status.textContent = message;
        status.className = "weather-status " + (type || "info");
        status.hidden = false;
    }

    function hideStatus() {
        var status = byId("weatherStatus");
        if (!status) return;
        status.hidden = true;
        status.textContent = "";
    }

    function renderRecentSearches() {
        var container = byId("recentSearches");
        var list = byId("recentSearchesList");
        if (!container || !list || !global.CampusWeather) return;

        var recent = typeof global.CampusWeather.getRecentSearches === "function"
            ? global.CampusWeather.getRecentSearches()
            : [];

        list.innerHTML = "";
        if (!recent.length) {
            container.hidden = true;
            return;
        }

        recent.forEach(function (city) {
            var chip = document.createElement("button");
            chip.type = "button";
            chip.className = "recent-search-chip";
            chip.textContent = city;
            chip.addEventListener("click", function () {
                var input = byId("cityInput");
                var clearButton = byId("clearButton");
                if (input) {
                    input.value = city;
                    input.focus();
                }
                if (clearButton) clearButton.hidden = false;
                searchByCity(city);
            });
            list.appendChild(chip);
        });

        container.hidden = false;
    }

    function setLoading(isLoading) {
        var button = byId("searchButton");
        var input = byId("cityInput");
        var label = byId("buttonText");
        if (button) {
            button.disabled = isLoading;
            button.setAttribute("aria-busy", String(isLoading));
        }
        if (input) input.disabled = isLoading;
        if (label) label.textContent = isLoading ? "Recherche..." : "Rechercher";
    }

    function formatNumber(value, decimals) {
        if (value === null || value === undefined || !Number.isFinite(Number(value))) return "--";
        return Number(value).toFixed(decimals || 0);
    }

    function updateFavoriteButton() {
        var button = byId("favoriteButton");
        if (!button) return;
        if (!state.location) {
            button.hidden = true;
            return;
        }
        button.hidden = false;
        var favorite = global.CampusWeather.isFavorite(state.location);
        button.textContent = favorite ? "★ Retirer des favoris" : "☆ Ajouter aux favoris";
        button.setAttribute("aria-pressed", String(favorite));
    }

    function displayWeather(location, data) {
        var current = data.current;
        var info = global.CampusWeather.getWeatherInfo(current.weather_code, current.is_day === 1);
        var details = [location.admin1, location.country].filter(Boolean);

        byId("cityName").textContent = location.name;
        byId("cityDetails").textContent = Array.from(new Set(details)).join(", ") || "Localisation disponible";
        byId("weatherDate").textContent = global.CampusWeather.formatDate(current.time, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        byId("temperature").textContent = global.CampusTemperature.formatValue(current.temperature_2m);
        byId("temperatureUnit").textContent = global.CampusTemperature.symbol();
        byId("feelsLike").textContent = global.CampusTemperature.format(current.apparent_temperature);
        byId("weatherIcon").textContent = info.icon;
        byId("weatherDescription").textContent = info.label;
        byId("windSpeed").textContent = Math.round(current.wind_speed_10m) + " km/h";
        byId("windDirection").textContent = global.CampusWeather.getWindDirection(current.wind_direction_10m);
        byId("humidity").textContent = Math.round(current.relative_humidity_2m) + " %";
        byId("precipitation").textContent = formatNumber(current.precipitation, 1) + " mm";

        state.location = location;
        state.data = data;

        byId("weatherResult").hidden = false;
        updateFavoriteButton();
    }

    async function fetchAndDisplay(location) {
        var data = await global.CampusWeather.fetchCurrent(location.latitude, location.longitude);
        global.CampusWeather.setLastLocation(location);
        displayWeather(location, data);
    }

    async function searchByCity(city) {
        hideStatus();
        byId("weatherResult").hidden = true;
        setLoading(true);
        showStatus("Recherche de la ville et récupération des données météo...", "loading");

        try {
            var location = await global.CampusWeather.geocodeCity(city);
            await fetchAndDisplay(location);
            if (typeof global.CampusWeather.addRecentSearch === "function") {
                global.CampusWeather.addRecentSearch(city);
                renderRecentSearches();
            }
            hideStatus();
            showStatus("Les conditions météorologiques ont été récupérées avec succès.", "info");
            byId("weatherResult").scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (error) {
            byId("weatherResult").hidden = true;
            showStatus(error.message || "Une erreur inattendue est survenue. Réessayez.", "error");
        } finally {
            setLoading(false);
        }
    }

    async function loadInitialLocation() {
        var location = global.CampusWeather.getLastLocation();
        if (!location) return;
        try {
            await fetchAndDisplay(location);
            hideStatus();
        } catch (error) {
            showStatus("Météo indisponible pour le moment. Recherchez une ville.", "error");
        }
    }

    function init() {
        if (!global.CampusWeather || !global.CampusTemperature) return;

        var form = byId("searchForm");
        var input = byId("cityInput");
        var clearButton = byId("clearButton");
        var favoriteButton = byId("favoriteButton");
        var clearRecent = byId("clearRecentSearches");

        if (!form || !input) return;

        renderRecentSearches();

        if (clearRecent) {
            clearRecent.addEventListener("click", function () {
                if (typeof global.CampusWeather.clearRecentSearches === "function") {
                    global.CampusWeather.clearRecentSearches();
                }
                renderRecentSearches();
            });
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var city = input.value.trim();
            if (!city) {
                showStatus("Veuillez entrer le nom d'une ville avant de rechercher.", "error");
                input.focus();
                return;
            }
            searchByCity(city);
        });

        if (clearButton) {
            clearButton.addEventListener("click", function () {
                input.value = "";
                clearButton.hidden = true;
                hideStatus();
                byId("weatherResult").hidden = true;
                state.location = null;
                state.data = null;
                input.focus();
            });
        }

        input.addEventListener("input", function () {
            if (clearButton) clearButton.hidden = input.value.length === 0;
        });

        if (favoriteButton) {
            favoriteButton.addEventListener("click", function () {
                if (!state.location) return;
                if (global.CampusWeather.isFavorite(state.location)) {
                    global.CampusWeather.removeFavorite(state.location);
                    showStatus("Ville retirée des favoris.", "info");
                } else {
                    global.CampusWeather.addFavorite(state.location);
                    showStatus("Ville ajoutée aux favoris. Retrouvez-la sur le tableau de bord.", "info");
                }
                updateFavoriteButton();
            });
        }

        global.CampusTemperature.onChange(function () {
            if (state.location && state.data) {
                displayWeather(state.location, state.data);
            }
        });

        var queryCity = global.CampusWeather.getQueryParam("city");
        if (queryCity) {
            input.value = queryCity;
            if (clearButton) clearButton.hidden = false;
            searchByCity(queryCity);
        } else {
            loadInitialLocation();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
