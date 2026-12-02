(function (global) {
    "use strict";

    var DEFAULT_LOCATION = Object.freeze({
        name: "Campus Tunis",
        country: "Tunisie",
        admin1: "Tunis",
        latitude: 36.8065,
        longitude: 10.1815
    });

    var STORAGE_KEYS = Object.freeze({
        UNIT: "campusweather.temperatureUnit",
        LAST_LOCATION: "campusweather.lastLocation",
        FAVORITES: "campusweather.favorites",
        RECENT_SEARCHES: "campusweather.recentSearches"
    });

    var CACHE_PREFIX = "campusweather.cache.";
    var CACHE_TTL_MS = 10 * 60 * 1000;
    var lastFetchWasCached = false;

    var API = Object.freeze({
        GEOCODING: "https://geocoding-api.open-meteo.com/v1/search",
        FORECAST: "https://api.open-meteo.com/v1/forecast"
    });

    var WMO_CODES = {
        0: { label: "Ciel dégagé", dayIcon: "☀️", nightIcon: "🌙" },
        1: { label: "Principalement dégagé", dayIcon: "🌤️", nightIcon: "🌙" },
        2: { label: "Partiellement nuageux", dayIcon: "⛅", nightIcon: "☁️" },
        3: { label: "Ciel couvert", dayIcon: "☁️", nightIcon: "☁️" },
        45: { label: "Brouillard", dayIcon: "🌫️", nightIcon: "🌫️" },
        48: { label: "Brouillard givrant", dayIcon: "🌫️", nightIcon: "🌫️" },
        51: { label: "Bruine légère", dayIcon: "🌦️", nightIcon: "🌧️" },
        53: { label: "Bruine modérée", dayIcon: "🌦️", nightIcon: "🌧️" },
        55: { label: "Bruine dense", dayIcon: "🌧️", nightIcon: "🌧️" },
        56: { label: "Bruine verglaçante légère", dayIcon: "🌧️", nightIcon: "🌧️" },
        57: { label: "Bruine verglaçante dense", dayIcon: "🌧️", nightIcon: "🌧️" },
        61: { label: "Pluie faible", dayIcon: "🌦️", nightIcon: "🌧️" },
        63: { label: "Pluie modérée", dayIcon: "🌧️", nightIcon: "🌧️" },
        65: { label: "Pluie forte", dayIcon: "🌧️", nightIcon: "🌧️" },
        66: { label: "Pluie verglaçante légère", dayIcon: "🌧️", nightIcon: "🌧️" },
        67: { label: "Pluie verglaçante forte", dayIcon: "🌧️", nightIcon: "🌧️" },
        71: { label: "Neige faible", dayIcon: "🌨️", nightIcon: "🌨️" },
        73: { label: "Neige modérée", dayIcon: "❄️", nightIcon: "❄️" },
        75: { label: "Neige forte", dayIcon: "❄️", nightIcon: "❄️" },
        77: { label: "Grains de neige", dayIcon: "🌨️", nightIcon: "🌨️" },
        80: { label: "Averses faibles", dayIcon: "🌦️", nightIcon: "🌧️" },
        81: { label: "Averses modérées", dayIcon: "🌧️", nightIcon: "🌧️" },
        82: { label: "Averses violentes", dayIcon: "⛈️", nightIcon: "⛈️" },
        85: { label: "Averses de neige", dayIcon: "🌨️", nightIcon: "🌨️" },
        86: { label: "Fortes averses de neige", dayIcon: "❄️", nightIcon: "❄️" },
        95: { label: "Orage", dayIcon: "⛈️", nightIcon: "⛈️" },
        96: { label: "Orage avec grêle légère", dayIcon: "⛈️", nightIcon: "⛈️" },
        99: { label: "Orage avec forte grêle", dayIcon: "⛈️", nightIcon: "⛈️" }
    };

    var FALLBACK_WEATHER = {
        label: "Conditions météorologiques variables",
        dayIcon: "🌡️",
        nightIcon: "🌡️"
    };

    function getWeatherInfo(code, isDay) {
        var entry = WMO_CODES[Number(code)] || FALLBACK_WEATHER;
        return {
            code: Number(code),
            label: entry.label,
            description: entry.label,
            icon: isDay === false ? entry.nightIcon : entry.dayIcon
        };
    }

    function readText(key, fallback) {
        try {
            var value = global.localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    }

    function writeText(key, value) {
        try {
            global.localStorage.setItem(key, value);
            return true;
        } catch (error) {
            return false;
        }
    }

    function readJson(key, fallback) {
        var raw = readText(key, null);
        if (raw === null) return fallback;
        try {
            return JSON.parse(raw);
        } catch (error) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        try {
            return writeText(key, JSON.stringify(value));
        } catch (error) {
            return false;
        }
    }

    function hashString(value) {
        var hash = 0;
        var text = String(value || "");
        for (var index = 0; index < text.length; index += 1) {
            hash = ((hash << 5) - hash) + text.charCodeAt(index);
            hash |= 0;
        }
        return Math.abs(hash).toString(36);
    }

    function readCache(url) {
        var entry = readJson(CACHE_PREFIX + hashString(url), null);
        if (!entry || !entry.savedAt || !entry.data) return null;
        if (Date.now() - Number(entry.savedAt) > CACHE_TTL_MS) return null;
        return entry.data;
    }

    function writeCache(url, data) {
        writeJson(CACHE_PREFIX + hashString(url), {
            savedAt: Date.now(),
            data: data
        });
    }

    function clearCache() {
        try {
            var keys = [];
            for (var index = 0; index < global.localStorage.length; index += 1) {
                var key = global.localStorage.key(index);
                if (key && key.indexOf(CACHE_PREFIX) === 0) keys.push(key);
            }
            keys.forEach(function (key) {
                global.localStorage.removeItem(key);
            });
            return keys.length;
        } catch (error) {
            return 0;
        }
    }

    function isLastFetchCached() {
        return lastFetchWasCached;
    }

    function normalizeLocation(location) {
        if (!location || typeof location !== "object") return null;
        var latitude = Number(location.latitude);
        var longitude = Number(location.longitude);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
        return {
            name: String(location.name || "Position actuelle"),
            country: location.country ? String(location.country) : "",
            admin1: location.admin1 ? String(location.admin1) : "",
            latitude: latitude,
            longitude: longitude
        };
    }

    function locationKey(location) {
        var normalized = normalizeLocation(location);
        if (!normalized) return "";
        return normalized.latitude.toFixed(4) + "," + normalized.longitude.toFixed(4);
    }

    function getLastLocation() {
        return normalizeLocation(readJson(STORAGE_KEYS.LAST_LOCATION, null)) || DEFAULT_LOCATION;
    }

    function setLastLocation(location) {
        var normalized = normalizeLocation(location);
        if (!normalized) return getLastLocation();
        writeJson(STORAGE_KEYS.LAST_LOCATION, normalized);
        return normalized;
    }

    function getFavorites() {
        var list = readJson(STORAGE_KEYS.FAVORITES, []);
        if (!Array.isArray(list)) return [];
        return list.map(normalizeLocation).filter(Boolean);
    }

    function setFavorites(list) {
        var unique = [];
        var seen = {};
        (Array.isArray(list) ? list : []).forEach(function (item) {
            var normalized = normalizeLocation(item);
            if (!normalized) return;
            var key = locationKey(normalized);
            if (!key || seen[key]) return;
            seen[key] = true;
            unique.push(normalized);
        });
        unique = unique.slice(0, 6);
        writeJson(STORAGE_KEYS.FAVORITES, unique);
        return unique;
    }

    function isFavorite(location) {
        var key = locationKey(location);
        return getFavorites().some(function (item) {
            return locationKey(item) === key;
        });
    }

    function addFavorite(location) {
        var normalized = normalizeLocation(location);
        if (!normalized) return getFavorites();
        return setFavorites(getFavorites().concat([normalized]));
    }

    function removeFavorite(location) {
        var key = locationKey(location);
        return setFavorites(getFavorites().filter(function (item) {
            return locationKey(item) !== key;
        }));
    }

    function getRecentSearches() {
        var list = readJson(STORAGE_KEYS.RECENT_SEARCHES, []);
        if (!Array.isArray(list)) return [];
        return list.map(function (item) {
            return String(item || "").trim();
        }).filter(Boolean).slice(0, 5);
    }

    function setRecentSearches(list) {
        var unique = [];
        var seen = {};
        (Array.isArray(list) ? list : []).forEach(function (item) {
            var name = String(item || "").trim();
            if (!name) return;
            var key = name.toLowerCase();
            if (seen[key]) return;
            seen[key] = true;
            unique.push(name);
        });
        unique = unique.slice(0, 5);
        writeJson(STORAGE_KEYS.RECENT_SEARCHES, unique);
        return unique;
    }

    function addRecentSearch(city) {
        var name = String(city || "").trim();
        if (!name) return getRecentSearches();
        return setRecentSearches([name].concat(getRecentSearches()));
    }

    function clearRecentSearches() {
        return setRecentSearches([]);
    }

    function getWindDirection(degrees) {
        if (!Number.isFinite(Number(degrees))) return "--";
        var directions = [
            "Nord", "Nord-Est", "Est", "Sud-Est",
            "Sud", "Sud-Ouest", "Ouest", "Nord-Ouest"
        ];
        var index = Math.round(Number(degrees) / 45) % 8;
        return directions[index];
    }

    function formatDate(value, options) {
        var date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return "--";
        return new Intl.DateTimeFormat("fr-FR", options || {
            weekday: "long",
            day: "numeric",
            month: "long"
        }).format(date);
    }

    function formatTime(value) {
        var date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) return "--";
        return new Intl.DateTimeFormat("fr-FR", {
            hour: "2-digit",
            minute: "2-digit"
        }).format(date);
    }

    function getQueryParam(name) {
        try {
            return new URLSearchParams(global.location.search).get(name);
        } catch (error) {
            return null;
        }
    }

    function buildSearchUrl(city) {
        return "pages/search-city.html?city=" + encodeURIComponent(city);
    }

    async function requestJson(url, options) {
        var opts = options || {};
        var useCache = opts.cache !== false;

        try {
            var response = await fetch(url, { headers: { Accept: "application/json" } });
            if (!response.ok) {
                throw new Error("Impossible de récupérer les données météo (HTTP " + response.status + ").");
            }
            var data = await response.json();
            lastFetchWasCached = false;
            if (useCache) writeCache(url, data);
            return data;
        } catch (error) {
            if (useCache) {
                var cached = readCache(url);
                if (cached) {
                    lastFetchWasCached = true;
                    return cached;
                }
            }
            throw error;
        }
    }

    async function geocodeCity(name) {
        var query = String(name || "").trim();
        if (!query) {
            throw new Error("Veuillez saisir le nom d'une ville.");
        }
        var url = new URL(API.GEOCODING);
        url.search = new URLSearchParams({
            name: query,
            count: "5",
            language: "fr",
            format: "json"
        }).toString();
        var data = await requestJson(url.toString());
        if (!data.results || !data.results.length) {
            throw new Error("Ville introuvable. Vérifiez le nom et réessayez.");
        }
        return normalizeLocation(data.results[0]);
    }

    async function fetchCurrent(latitude, longitude) {
        var url = new URL(API.FORECAST);
        url.search = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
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
        }).toString();
        var data = await requestJson(url.toString());
        if (!data.current) {
            throw new Error("Les données météo actuelles sont indisponibles.");
        }
        return data;
    }

    async function fetchOverview(latitude, longitude) {
        var url = new URL(API.FORECAST);
        url.search = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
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
            daily: [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_probability_max",
                "wind_speed_10m_max",
                "uv_index_max"
            ].join(","),
            timezone: "auto",
            forecast_days: "7"
        }).toString();
        var data = await requestJson(url.toString());
        if (!data.current || !data.daily) {
            throw new Error("Les données météo sont indisponibles.");
        }
        return data;
    }

    async function fetchForecast(latitude, longitude) {
        var url = new URL(API.FORECAST);
        url.search = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            hourly: [
                "temperature_2m",
                "weather_code",
                "precipitation_probability"
            ].join(","),
            daily: [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_probability_max",
                "wind_speed_10m_max",
                "uv_index_max"
            ].join(","),
            timezone: "auto",
            forecast_days: "7"
        }).toString();
        var data = await requestJson(url.toString());
        if (!data.hourly || !data.daily) {
            throw new Error("Les prévisions sont indisponibles.");
        }
        return data;
    }

    global.CampusWeather = {
        DEFAULT_LOCATION: DEFAULT_LOCATION,
        STORAGE_KEYS: STORAGE_KEYS,
        WMO_CODES: WMO_CODES,
        getWeatherInfo: getWeatherInfo,
        normalizeLocation: normalizeLocation,
        locationKey: locationKey,
        getLastLocation: getLastLocation,
        setLastLocation: setLastLocation,
        getFavorites: getFavorites,
        setFavorites: setFavorites,
        isFavorite: isFavorite,
        addFavorite: addFavorite,
        removeFavorite: removeFavorite,
        getRecentSearches: getRecentSearches,
        setRecentSearches: setRecentSearches,
        addRecentSearch: addRecentSearch,
        clearRecentSearches: clearRecentSearches,
        clearCache: clearCache,
        isLastFetchCached: isLastFetchCached,
        getWindDirection: getWindDirection,
        formatDate: formatDate,
        formatTime: formatTime,
        getQueryParam: getQueryParam,
        buildSearchUrl: buildSearchUrl,
        geocodeCity: geocodeCity,
        fetchCurrent: fetchCurrent,
        fetchOverview: fetchOverview,
        fetchForecast: fetchForecast
    };
})(window);
