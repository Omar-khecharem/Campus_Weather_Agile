(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function renderDate() {
        var element = byId("summaryDate");
        if (!element || !global.CampusWeather) return;
        element.textContent = global.CampusWeather.formatDate(new Date(), {
            weekday: "long",
            day: "numeric",
            month: "long"
        });
    }

    function render(data) {
        var current = data.current;
        var daily = data.daily;
        if (!current || !daily) return;

        var today = {
            code: daily.weather_code[0],
            min: daily.temperature_2m_min[0],
            max: daily.temperature_2m_max[0],
            rain: Number(daily.precipitation_probability_max[0]) || 0,
            wind: Number(daily.wind_speed_10m_max[0]) || 0,
            uv: Number(daily.uv_index_max[0]) || 0,
            now: current.temperature_2m
        };

        var info = global.CampusWeather.getWeatherInfo(today.code, current.is_day === 1);
        var tips = global.CampusTips ? global.CampusTips.buildTips(today) : [];
        var content = byId("summaryContent");
        if (!content) return;

        content.innerHTML = [
            '<div class="summary-main">',
            '<span class="summary-icon" aria-hidden="true">' + info.icon + '</span>',
            '<span class="summary-temp">' + global.CampusTemperature.format(today.now) + '</span>',
            '</div>',
            '<p class="summary-desc">' + info.label + '</p>',
            '<div class="summary-grid">',
            '<div class="summary-item"><span>🌡️ Min / Max</span><strong>' +
                global.CampusTemperature.format(today.min) + ' / ' +
                global.CampusTemperature.format(today.max) + '</strong></div>',
            '<div class="summary-item"><span>☔ Risque de pluie</span><strong>' + today.rain + ' %</strong></div>',
            '<div class="summary-item"><span>💨 Vent max</span><strong>' + Math.round(today.wind) + ' km/h</strong></div>',
            '<div class="summary-item"><span>🔆 Indice UV</span><strong>' + Math.round(today.uv) + '</strong></div>',
            '</div>',
            '<div class="summary-tips">',
            '<h2>🎓 Avant d\'aller en cours</h2>',
            '<ul>' + tips.map(function (tip) { return "<li>" + tip + "</li>"; }).join("") + '</ul>',
            '</div>'
        ].join("");
    }

    function showError(message) {
        var content = byId("summaryContent");
        if (!content) return;
        content.innerHTML = '<p class="summary-error">⚠️ ' + message + '</p>';
    }

    async function load(location) {
        try {
            var data = await global.CampusWeather.fetchOverview(location.latitude, location.longitude);
            state.location = location;
            state.data = data;
            global.CampusWeather.setLastLocation(location);
            render(data);
        } catch (error) {
            showError(error.message || "Impossible de charger le résumé météo. Vérifiez votre connexion.");
        }
    }

    async function init() {
        if (!global.CampusWeather || !global.CampusTemperature) return;
        renderDate();

        global.CampusTemperature.onChange(function () {
            if (state.data) render(state.data);
        });

        var queryCity = global.CampusWeather.getQueryParam("city");
        if (queryCity) {
            try {
                var location = await global.CampusWeather.geocodeCity(queryCity);
                await load(location);
            } catch (error) {
                showError(error.message || "Ville introuvable.");
            }
            return;
        }

        await load(global.CampusWeather.getLastLocation());
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
