(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function setStatus(message, isError) {
        var element = byId("forecastStatus");
        if (!element) return;
        element.textContent = message || "";
        element.classList.toggle("is-error", Boolean(isError));
        element.hidden = !message;
    }

    function formatTemp(celsius) {
        return global.CampusTemperature.format(celsius);
    }

    function getHourlyWindow(hourly) {
        var now = new Date();
        now.setMinutes(0, 0, 0);

        var startIndex = hourly.time.findIndex(function (time) {
            return new Date(time).getTime() >= now.getTime();
        });
        if (startIndex === -1) startIndex = 0;

        return {
            start: startIndex,
            end: Math.min(hourly.time.length, startIndex + 24)
        };
    }

    function renderHourly(hourly) {
        var container = byId("hourlyList");
        if (!container || !hourly || !hourly.time) return;

        var range = getHourlyWindow(hourly);
        var html = "";

        for (var index = range.start; index < range.end; index += 1) {
            var date = new Date(hourly.time[index]);
            var hour = date.getHours();
            var isNight = hour >= 21 || hour < 6;
            var info = global.CampusWeather.getWeatherInfo(hourly.weather_code[index], !isNight);
            var rain = hourly.precipitation_probability ? hourly.precipitation_probability[index] : 0;
            var isNow = index === range.start;
            var hourLabel = isNow ? '<span class="now-badge">Actuel</span>' : String(hour).padStart(2, "0") + ":00";

            html += [
                '<div class="hourly-card ' + (isNow ? "now" : "") + '" title="' + info.label + '">',
                '<span class="hourly-time">' + hourLabel + '</span>',
                '<div class="hourly-icon-wrap"><span class="hourly-emoji">' + info.icon + '</span></div>',
                '<span class="hourly-temp">' + formatTemp(hourly.temperature_2m[index]) + '</span>',
                rain > 0
                    ? '<span class="hourly-rain" title="Probabilité de pluie">💧 ' + rain + '%</span>'
                    : '<span class="hourly-rain" style="visibility: hidden;">-</span>',
                '</div>'
            ].join("");
        }

        container.innerHTML = html;
    }

    function renderTrend(hourly) {
        var chart = byId("trendChart");
        if (!chart || !hourly || !hourly.time) return;

        var range = getHourlyWindow(hourly);
        var values = [];

        for (var index = range.start; index < range.end; index += 1) {
            var converted = global.CampusTemperature.convert(hourly.temperature_2m[index]);
            values.push(Number.isFinite(converted) ? converted : null);
        }

        var valid = values.filter(function (value) {
            return value !== null;
        });

        if (!valid.length) {
            chart.innerHTML = "";
            return;
        }

        var min = Math.min.apply(null, valid);
        var max = Math.max.apply(null, valid);
        if (min === max) {
            min -= 1;
            max += 1;
        }

        var width = 720;
        var height = 220;
        var padding = { top: 24, right: 20, bottom: 34, left: 46 };
        var innerWidth = width - padding.left - padding.right;
        var innerHeight = height - padding.top - padding.bottom;
        var step = values.length > 1 ? innerWidth / (values.length - 1) : 0;

        var points = values.map(function (value, pointIndex) {
            if (value === null) return null;
            var x = padding.left + step * pointIndex;
            var y = padding.top + innerHeight - ((value - min) / (max - min)) * innerHeight;
            return { x: x, y: y };
        });

        var linePoints = points.filter(Boolean).map(function (point) {
            return point.x.toFixed(1) + "," + point.y.toFixed(1);
        }).join(" ");

        var first = points.find(Boolean);
        var last = points.slice().reverse().find(Boolean);
        var areaPoints = first && last
            ? first.x.toFixed(1) + "," + (padding.top + innerHeight) + " " +
                linePoints + " " +
                last.x.toFixed(1) + "," + (padding.top + innerHeight)
            : "";

        var grid = "";
        for (var gridIndex = 0; gridIndex <= 4; gridIndex += 1) {
            var gridY = padding.top + (innerHeight / 4) * gridIndex;
            var gridValue = max - ((max - min) / 4) * gridIndex;
            grid += '<line class="trend-grid" x1="' + padding.left + '" y1="' + gridY +
                '" x2="' + (width - padding.right) + '" y2="' + gridY + '"></line>';
            grid += '<text class="trend-axis-label" x="' + (padding.left - 8) + '" y="' +
                (gridY + 4) + '" text-anchor="end">' + Math.round(gridValue) + "°</text>";
        }

        var labels = "";
        for (var labelIndex = 0; labelIndex < values.length; labelIndex += 4) {
            var labelDate = new Date(hourly.time[range.start + labelIndex]);
            var labelX = padding.left + step * labelIndex;
            labels += '<text class="trend-axis-label" x="' + labelX + '" y="' + (height - 10) +
                '" text-anchor="middle">' + String(labelDate.getHours()).padStart(2, "0") + "h</text>";
        }

        var dots = points.map(function (point, pointIndex) {
            if (!point) return "";
            var isNow = pointIndex === 0;
            return '<circle class="trend-point' + (isNow ? " is-now" : "") + '" cx="' +
                point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="' +
                (isNow ? 5 : 3.5) + '"></circle>';
        }).join("");

        chart.innerHTML = [
            '<defs>',
            '<linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#2563eb" stop-opacity="0.35"></stop>',
            '<stop offset="100%" stop-color="#2563eb" stop-opacity="0"></stop>',
            '</linearGradient>',
            '</defs>',
            grid,
            '<polygon class="trend-area" points="' + areaPoints + '"></polygon>',
            '<polyline class="trend-line" points="' + linePoints + '"></polyline>',
            dots,
            labels,
            '<text class="trend-axis-label" x="' + (width - padding.right) + '" y="14" text-anchor="end">' +
                global.CampusTemperature.symbol() + '</text>'
        ].join("");
    }

    function renderDaily(daily) {
        var container = byId("dailyList");
        if (!container || !daily || !daily.time) return;

        var count = Math.min(daily.time.length, 7);
        var mins = daily.temperature_2m_min.slice(0, count);
        var maxs = daily.temperature_2m_max.slice(0, count);
        var globalMin = Math.min.apply(null, mins);
        var globalMax = Math.max.apply(null, maxs);
        if (globalMin === globalMax) globalMax += 1;

        var html = "";

        for (var index = 0; index < count; index += 1) {
            var date = new Date(daily.time[index] + "T00:00:00");
            var isToday = index === 0;
            var dayName = isToday
                ? "Aujourd'hui"
                : global.CampusWeather.formatDate(date, { weekday: "long" });
            dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
            var dateLabel = global.CampusWeather.formatDate(date, { day: "numeric", month: "short" });
            var info = global.CampusWeather.getWeatherInfo(daily.weather_code[index], true);
            var min = daily.temperature_2m_min[index];
            var max = daily.temperature_2m_max[index];
            var rain = daily.precipitation_probability_max ? daily.precipitation_probability_max[index] : 0;

            var leftPct = Math.max(0, ((min - globalMin) / (globalMax - globalMin)) * 100);
            var rightPct = Math.min(100, ((max - globalMin) / (globalMax - globalMin)) * 100);
            var barWidth = Math.max(12, rightPct - leftPct);

            html += [
                '<div class="daily-row ' + (isToday ? "daily-today" : "") + '">',
                '<div class="daily-day-col">',
                '<span class="day-name">' + dayName + '</span>',
                '<span class="sub-date">' + dateLabel + '</span>',
                '</div>',
                '<div class="daily-weather-col">',
                '<span class="daily-emoji">' + info.icon + '</span>',
                '<span class="daily-desc">' + info.label + '</span>',
                rain >= 20 ? '<span class="daily-rain-badge" title="Risque de pluie">💧 ' + rain + '%</span>' : "",
                '</div>',
                '<div class="daily-bar-col">',
                '<div class="temp-bar-bg">',
                '<div class="temp-bar-fill" style="margin-left: ' + leftPct + '%; width: ' + barWidth + '%;"></div>',
                '</div>',
                '</div>',
                '<div class="daily-temp-col">',
                '<span class="temp-min" title="Température minimale">' + formatTemp(min) + '</span>',
                '<span class="temp-separator">/</span>',
                '<span class="temp-max" title="Température maximale">' + formatTemp(max) + '</span>',
                '</div>',
                '</div>'
            ].join("");
        }

        container.innerHTML = html;
    }

    function renderAll() {
        if (!state.data) return;
        renderHourly(state.data.hourly);
        renderTrend(state.data.hourly);
        renderDaily(state.data.daily);
    }

    function setupControls() {
        var slider = byId("hourlyList");
        var left = byId("scrollLeftBtn");
        var right = byId("scrollRightBtn");

        if (left && slider) {
            left.addEventListener("click", function () {
                slider.scrollBy({ left: -240, behavior: "smooth" });
            });
        }

        if (right && slider) {
            right.addEventListener("click", function () {
                slider.scrollBy({ left: 240, behavior: "smooth" });
            });
        }

        var dateDisplay = byId("currentDateDisplay");
        if (dateDisplay) {
            dateDisplay.textContent = " • " + global.CampusWeather.formatDate(new Date(), {
                weekday: "short",
                day: "numeric",
                month: "long"
            });
        }

        if (global.CampusTemperature) {
            global.CampusTemperature.onChange(renderAll);
        }
    }

    function useFallback() {
        var now = new Date();
        var hourlyTimes = [];
        var hourlyTemps = [];
        var hourlyCodes = [];
        var hourlyRain = [];

        for (var index = 0; index < 30; index += 1) {
            var hourDate = new Date(now.getTime() + index * 3600000);
            hourlyTimes.push(hourDate.toISOString());
            hourlyTemps.push(17 + Math.round(Math.sin(index / 2) * 5));
            hourlyCodes.push(index % 5 === 0 ? 61 : (index % 3 === 0 ? 2 : 0));
            hourlyRain.push(index % 5 === 0 ? 45 : 0);
        }

        var dailyTimes = [];
        for (var day = 0; day < 7; day += 1) {
            var dayDate = new Date(now.getTime() + day * 86400000);
            dailyTimes.push(dayDate.toISOString().slice(0, 10));
        }

        state.data = {
            hourly: {
                time: hourlyTimes,
                temperature_2m: hourlyTemps,
                weather_code: hourlyCodes,
                precipitation_probability: hourlyRain
            },
            daily: {
                time: dailyTimes,
                temperature_2m_min: [12, 13, 11, 14, 13, 12, 14],
                temperature_2m_max: [22, 24, 20, 21, 23, 22, 25],
                weather_code: [0, 1, 61, 2, 0, 80, 1],
                precipitation_probability_max: [5, 10, 70, 20, 0, 50, 10]
            }
        };

        renderAll();
    }

    async function loadLocation(location) {
        state.location = location;
        var name = byId("locationName");
        if (name) {
            name.textContent = location.name + (location.country ? ", " + location.country : "");
        }

        setStatus("Chargement des prévisions...", false);

        try {
            var data = await global.CampusWeather.fetchForecast(location.latitude, location.longitude);
            state.data = data;
            global.CampusWeather.setLastLocation(location);
            renderAll();
            setStatus("", false);
        } catch (error) {
            setStatus("Prévisions indisponibles. Affichage de données de secours.", true);
            useFallback();
        }
    }

    async function init() {
        if (!global.CampusWeather || !global.CampusTemperature) return;
        setupControls();

        var queryCity = global.CampusWeather.getQueryParam("city");
        if (queryCity) {
            try {
                var location = await global.CampusWeather.geocodeCity(queryCity);
                await loadLocation(location);
            } catch (error) {
                setStatus(error.message || "Ville introuvable.", true);
            }
            return;
        }

        await loadLocation(global.CampusWeather.getLastLocation());
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
