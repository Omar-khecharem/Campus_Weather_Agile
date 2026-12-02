(function (global) {
    "use strict";

    function buildTips(weather) {
        if (!weather) {
            return ["Les conseils s'afficheront dès que la météo sera chargée."];
        }

        var tips = [];
        var rain = Number(weather.rain) || 0;
        var min = Number(weather.min);
        var max = Number(weather.max);
        var wind = Number(weather.wind) || 0;
        var uv = Number(weather.uv) || 0;

        if (rain >= 50) {
            tips.push("☂️ Prenez un parapluie, la pluie est probable.");
        } else if (rain >= 20) {
            tips.push("🌦️ Un peu de pluie possible, gardez une veste imperméable.");
        }

        if (Number.isFinite(min) && min <= 10) {
            tips.push("🧥 Il fait froid le matin, couvrez-vous bien.");
        }

        if (Number.isFinite(max) && max >= 30) {
            tips.push("💧 Forte chaleur : pensez à boire de l'eau.");
        }

        if (wind >= 40) {
            tips.push("💨 Vent fort : attention en vous déplaçant.");
        }

        if (uv >= 6) {
            tips.push("🧴 UV élevés : crème solaire et casquette.");
        }

        if (!tips.length) {
            tips.push("😊 Belle journée, rien de spécial à prévoir.");
        }

        return tips.slice(0, 4);
    }

    function render(container, weather) {
        if (!container) return;
        var tips = buildTips(weather);
        container.innerHTML = '<ul class="tips-list">' + tips.map(function (tip) {
            return "<li>" + tip + "</li>";
        }).join("") + "</ul>";
    }

    global.CampusTips = {
        buildTips: buildTips,
        render: render
    };
})(window);
