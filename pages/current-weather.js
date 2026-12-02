(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function setError(message) {
        var element = byId("errorMessage");
        if (element) element.textContent = message || "";
    }

    function setLoading(isLoading) {
        var loading = byId("loadingMessage");
        var search = byId("searchButton");
        var clear = byId("clearButton");
        var input = byId("cityInput");
        if (loading) loading.hidden = !isLoading;
        if (search) search.disabled = isLoading;
        if (clear) clear.disabled = isLoading;
        if (input) input.disabled = isLoading;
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

        byId("cityName").textContent = location.name + (location.country ? ", " + location.country : "");
        byId("weatherIcon").textContent = info.icon;
        byId("weatherIcon").setAttribute("aria-label", info.label);
        byId("temperature").textContent = global.CampusTemperature.format(current.temperature_2m);
        byId("description").textContent = info.label;
        byId("dayStatus").textContent = current.is_day === 1 ? "🌞 Période : Jour" : "🌙 Période : Nuit";
        byId("humidity").textContent = Math.round(current.relative_humidity_2m) + " %";
        byId("wind").textContent = Math.round(current.wind_speed_10m) + " km/h";
        byId("feelsLike").textContent = global.CampusTemperature.format(current.apparent_temperature);
        byId("precipitation").textContent = (Number(current.precipitation) || 0).toFixed(1) + " mm";
        byId("windDirection").textContent = global.CampusWeather.getWindDirection(current.wind_direction_10m);
        byId("weatherDate").textContent = "Dernière mise à jour : " + global.CampusWeather.formatDate(current.time, {
            dateStyle: "short",
            timeStyle: "short"
        });

        var forecastLink = byId("forecastLink");
        if (forecastLink) {
            forecastLink.href = "forecast.html?city=" + encodeURIComponent(location.name);
        }

        state.location = location;
        state.data = data;
        updateFavoriteButton();
    }

    async function fetchAndDisplay(location) {
        var data = await global.CampusWeather.fetchCurrent(location.latitude, location.longitude);
        global.CampusWeather.setLastLocation(location);
        displayWeather(location, data);
    }

    async function searchCity(city) {
        setError("");
        setLoading(true);
        try {
            var location = await global.CampusWeather.geocodeCity(city);
            await fetchAndDisplay(location);
        } catch (error) {
            setError(error.message || "Impossible de récupérer la météo. Réessayez.");
        } finally {
            setLoading(false);
        }
    }

    async function loadInitialLocation() {
        var location = global.CampusWeather.getLastLocation();
        setLoading(true);
        try {
            await fetchAndDisplay(location);
        } catch (error) {
            setError("Météo indisponible pour le moment. Recherchez une ville.");
        } finally {
            setLoading(false);
        }
    }

    function init() {
        if (!global.CampusWeather || !global.CampusTemperature) return;

        var form = byId("weatherForm");
        var input = byId("cityInput");
        var clearButton = byId("clearButton");
        var favoriteButton = byId("favoriteButton");

        if (!form || !input) return;

        updateFavoriteButton();

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var city = input.value.trim();
            if (!city) {
                setError("Veuillez saisir le nom d'une ville.");
                input.focus();
                return;
            }
            searchCity(city);
        });

        if (clearButton) {
            clearButton.addEventListener("click", function () {
                input.value = "";
                setError("");
                input.focus();
            });
        }

        if (favoriteButton) {
            favoriteButton.addEventListener("click", function () {
                if (!state.location) return;
                if (global.CampusWeather.isFavorite(state.location)) {
                    global.CampusWeather.removeFavorite(state.location);
                } else {
                    global.CampusWeather.addFavorite(state.location);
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
            searchCity(queryCity);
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
