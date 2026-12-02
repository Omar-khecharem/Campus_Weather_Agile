(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null,
        loading: false
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function setStatus(message, isError) {
        var element = byId("dashboardStatus");
        if (!element) return;
        element.textContent = message;
        element.classList.toggle("is-error", Boolean(isError));
    }

    function renderWeather(location, data) {
        var current = data.current;
        var daily = data.daily;
        var info = global.CampusWeather.getWeatherInfo(current.weather_code, current.is_day === 1);
        var today = daily ? {
            min: daily.temperature_2m_min[0],
            max: daily.temperature_2m_max[0],
            rain: daily.precipitation_probability_max[0]
        } : null;

        var city = byId("dashboardCity");
        if (city) {
            city.textContent = location.name + (location.country ? ", " + location.country : "");
        }

        var date = byId("dashboardDate");
        if (date) {
            date.textContent = global.CampusWeather.formatDate(new Date(), {
                weekday: "long",
                day: "numeric",
                month: "long"
            });
        }

        var icon = byId("dashboardIcon");
        if (icon) icon.textContent = info.icon;

        var temperature = byId("dashboardTemp");
        if (temperature) temperature.textContent = global.CampusTemperature.format(current.temperature_2m);

        var description = byId("dashboardDesc");
        if (description) {
            description.textContent = info.label + (today
                ? " · min " + global.CampusTemperature.format(today.min) + " / max " + global.CampusTemperature.format(today.max)
                : "");
        }

        var feels = byId("dashboardFeels");
        if (feels) feels.textContent = global.CampusTemperature.format(current.apparent_temperature);

        var humidity = byId("dashboardHumidity");
        if (humidity) humidity.textContent = Math.round(current.relative_humidity_2m) + " %";

        var wind = byId("dashboardWind");
        if (wind) {
            wind.textContent = Math.round(current.wind_speed_10m) + " km/h · " +
                global.CampusWeather.getWindDirection(current.wind_direction_10m);
        }

        var rain = byId("dashboardRain");
        if (rain) rain.textContent = (today ? today.rain : 0) + " %";

        var badge = byId("dashboardBadge");
        if (badge) badge.textContent = current.is_day === 1 ? "Jour" : "Nuit";
    }

    function updateAIContext(location, data) {
        if (!global.CampusAI || typeof global.CampusAI.setContext !== "function") return;
        var daily = data.daily;
        var current = data.current;
        global.CampusAI.setContext({
            location: location,
            weather: {
                temp: current.temperature_2m,
                min: daily ? daily.temperature_2m_min[0] : null,
                max: daily ? daily.temperature_2m_max[0] : null,
                rain: daily ? daily.precipitation_probability_max[0] : null,
                wind: daily ? daily.wind_speed_10m_max[0] : null,
                uv: daily ? daily.uv_index_max[0] : null
            }
        });
    }

    function renderTips(data) {
        var container = byId("campusTipsSection");
        if (!container || !global.CampusTips || !data.daily) return;
        var daily = data.daily;
        global.CampusTips.render(container, {
            rain: daily.precipitation_probability_max[0],
            min: daily.temperature_2m_min[0],
            max: daily.temperature_2m_max[0],
            wind: daily.wind_speed_10m_max[0],
            uv: daily.uv_index_max[0]
        });
    }

    function countAlertDays(data) {
        var daily = data.daily;
        if (!daily || !daily.time) return 0;
        var count = 0;
        for (var index = 0; index < daily.time.length; index += 1) {
            var code = Number(daily.weather_code[index]);
            var rain = Number(daily.precipitation_probability_max[index]) || 0;
            var max = Number(daily.temperature_2m_max[index]);
            var wind = Number(daily.wind_speed_10m_max[index]) || 0;
            var uv = Number(daily.uv_index_max[index]) || 0;
            var alert = [95, 96, 99].indexOf(code) !== -1 || rain >= 70 || max >= 35 || wind >= 50 || uv >= 8;
            if (alert) count += 1;
        }
        return count;
    }

    function updateAlertBadge(data) {
        var badge = byId("alertsBadge");
        if (!badge) return;
        var count = countAlertDays(data);
        badge.textContent = count === 0 ? "Aucune" : count + " jour" + (count > 1 ? "s" : "");
        badge.classList.toggle("badge--warning", count > 0);
        badge.classList.toggle("badge--calm", count === 0);
    }

    function renderFavorites() {
        var container = byId("favoritesSection");
        if (!container || !global.CampusFavorites) return;
        global.CampusFavorites.render(container, {
            onSelect: function (location) {
                loadLocation(location);
            }
        });
    }

    function initGeolocation() {
        var container = byId("geolocationSection");
        if (!container || !global.CampusGeolocation) return;
        global.CampusGeolocation.init(container, {
            onLocation: function (location) {
                loadLocation(location);
            }
        });
    }

    function initSearch() {
        var form = byId("dashboardSearchForm");
        var input = byId("dashboardSearchInput");
        if (!form || !input) return;

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var city = input.value.trim();
            if (!city) {
                setStatus("Veuillez saisir le nom d'une ville.", true);
                input.focus();
                return;
            }
            global.location.href = global.CampusWeather.buildSearchUrl(city);
        });
    }

    async function loadLocation(location) {
        if (!location || state.loading) return;
        state.loading = true;
        state.location = location;
        setStatus("Chargement de la météo pour " + location.name + "...", false);

        try {
            var data = await global.CampusWeather.fetchOverview(location.latitude, location.longitude);
            state.data = data;
            global.CampusWeather.setLastLocation(location);
            renderWeather(location, data);
            renderTips(data);
            updateAlertBadge(data);
            updateAIContext(location, data);
            var cached = typeof global.CampusWeather.isLastFetchCached === "function" &&
                global.CampusWeather.isLastFetchCached();
            setStatus("Dernière mise à jour : " + global.CampusWeather.formatTime(new Date()) +
                (cached ? " · données en cache" : ""), false);
            renderFavorites();
        } catch (error) {
            setStatus(error.message || "Impossible de charger la météo. Réessayez.", true);
        } finally {
            state.loading = false;
        }
    }

    function initUnitSync() {
        if (!global.CampusTemperature) return;
        global.CampusTemperature.onChange(function () {
            if (state.data && state.location) {
                renderWeather(state.location, state.data);
            }
        });
    }

    function init() {
        if (!global.CampusWeather) return;
        state.location = global.CampusWeather.getLastLocation();
        initSearch();
        initGeolocation();
        initUnitSync();
        renderFavorites();
        loadLocation(state.location);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
