(function (global) {
    "use strict";

    var state = {
        location: null,
        data: null,
        alerts: []
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function severityLabel(level) {
        return level === "high" ? "Gravité élevée" : "Gravité modérée";
    }

    function dayLabel(index, dateString) {
        if (index === 0) return "Aujourd'hui";
        if (index === 1) return "Demain";
        return global.CampusWeather.formatDate(new Date(dateString + "T00:00:00"), {
            weekday: "long",
            day: "numeric",
            month: "long"
        });
    }

    function buildAlerts(location, data) {
        var daily = data.daily;
        var alerts = [];
        if (!daily || !daily.time) return alerts;

        for (var index = 0; index < daily.time.length; index += 1) {
            var code = Number(daily.weather_code[index]);
            var rain = Number(daily.precipitation_probability_max[index]) || 0;
            var max = Number(daily.temperature_2m_max[index]);
            var wind = Number(daily.wind_speed_10m_max[index]) || 0;
            var uv = Number(daily.uv_index_max[index]) || 0;
            var alert = null;

            if ([95, 96, 99].indexOf(code) !== -1) {
                alert = {
                    level: "high",
                    icon: "⛈️",
                    title: "Risque d'orage",
                    description: "Des orages sont prévus. Évitez les zones dégagées et restez à l'abri.",
                    category: "Orage"
                };
            } else if (rain >= 70) {
                alert = {
                    level: "high",
                    icon: "🌧️",
                    title: "Fortes pluies",
                    description: "Des pluies importantes sont possibles. Prévoyez un parapluie et attention aux routes glissantes.",
                    category: "Pluie"
                };
            } else if (Number.isFinite(max) && max >= 35) {
                alert = {
                    level: "high",
                    icon: "🌡️",
                    title: "Chaleur extrême",
                    description: "Températures très élevées. Hydratez-vous et évitez une exposition prolongée au soleil.",
                    category: "Température"
                };
            } else if (wind >= 50) {
                alert = {
                    level: "moderate",
                    icon: "💨",
                    title: "Vent fort",
                    description: "Rafales importantes. Attention aux objets emportés et aux déplacements.",
                    category: "Vent"
                };
            } else if (uv >= 8) {
                alert = {
                    level: "moderate",
                    icon: "🔆",
                    title: "UV élevés",
                    description: "Indice UV très élevé. Crème solaire, lunettes et casquette recommandées.",
                    category: "UV"
                };
            }

            if (alert) {
                alert.status = index === 0 ? "active" : "upcoming";
                alert.day = dayLabel(index, daily.time[index]);
                alert.location = location.name;
                alerts.push(alert);
            }
        }

        return alerts;
    }

    function updateCounts() {
        var total = state.alerts.length;
        var active = state.alerts.filter(function (alert) {
            return alert.status === "active";
        }).length;
        var upcoming = total - active;

        byId("totalCount").textContent = total;
        byId("activeCount").textContent = active;
        byId("upcomingCount").textContent = upcoming;
        byId("alertCountLabel").textContent = total + (total > 1 ? " alertes" : " alerte");
    }

    function filterAlerts(status) {
        var cards = document.querySelectorAll(".alert-card");
        var visible = 0;

        cards.forEach(function (card) {
            var matches = status === "all" || card.dataset.status === status;
            card.hidden = !matches;
            if (matches) visible += 1;
        });

        var empty = byId("emptyState");
        if (empty) empty.hidden = visible !== 0;
    }

    function renderAlerts() {
        var grid = byId("alertsGrid");
        if (!grid) return;

        if (!state.alerts.length) {
            grid.innerHTML = "";
            var empty = byId("emptyState");
            if (empty) empty.hidden = false;
            updateCounts();
            return;
        }

        grid.innerHTML = state.alerts.map(function (alert) {
            return [
                '<article class="alert-card" data-status="' + alert.status + '">',
                '<div class="alert-top">',
                '<span class="alert-icon" aria-hidden="true">' + alert.icon + '</span>',
                '<span class="alert-status ' + alert.status + '">' +
                    (alert.status === "active" ? "Aujourd'hui" : "À venir") + '</span>',
                '</div>',
                '<span class="severity ' + alert.level + '">' + severityLabel(alert.level) + '</span>',
                '<h3>' + alert.title + '</h3>',
                '<p class="alert-description">' + alert.description + '</p>',
                '<div class="alert-details">',
                '<p><span aria-hidden="true">📍</span> ' + alert.location + '</p>',
                '<p><span aria-hidden="true">🕒</span> ' + alert.day + ' · toute la journée</p>',
                '</div>',
                '<div class="alert-category">' + alert.category + '</div>',
                '</article>'
            ].join("");
        }).join("");

        updateCounts();
        filterAlerts("all");
    }

    function setupFilters() {
        var buttons = document.querySelectorAll(".filter-btn");

        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                buttons.forEach(function (item) {
                    item.classList.remove("active");
                    item.setAttribute("aria-pressed", "false");
                });
                button.classList.add("active");
                button.setAttribute("aria-pressed", "true");
                filterAlerts(button.dataset.filter);
            });
        });
    }

    function setNotifyStatus(message, isError) {
        var status = byId("notifyStatus");
        if (!status) return;
        status.textContent = message || "";
        status.classList.toggle("is-error", Boolean(isError));
    }

    function updateNotificationButton() {
        var button = byId("notifyButton");
        if (!button) return;
        if (!("Notification" in global)) {
            button.disabled = true;
            button.textContent = "Notifications indisponibles";
            return;
        }
        button.textContent = global.Notification.permission === "granted"
            ? "🔔 Tester la notification"
            : "🔔 Activer les notifications";
    }

    function showAlertNotification() {
        if (!("Notification" in global) || global.Notification.permission !== "granted") {
            setNotifyStatus("Autorisez les notifications pour recevoir les alertes.", true);
            return;
        }

        var active = state.alerts.filter(function (alert) {
            return alert.status === "active";
        });

        if (!active.length) {
            setNotifyStatus("Aucune alerte active aujourd'hui. Rien à notifier.");
            return;
        }

        var first = active[0];
        new global.Notification("CampusWeather — " + first.title, {
            body: first.description + " (" + first.location + ")",
            tag: "campusweather-alert"
        });
        setNotifyStatus("Notification envoyée pour " + first.title + ".");
    }

    function setupNotifications() {
        var button = byId("notifyButton");
        if (!button) return;

        if (!("Notification" in global)) {
            button.disabled = true;
            button.textContent = "Notifications indisponibles";
            setNotifyStatus("Ce navigateur ne prend pas en charge les notifications.", true);
            return;
        }

        updateNotificationButton();

        button.addEventListener("click", function () {
            if (global.Notification.permission === "granted") {
                showAlertNotification();
                return;
            }

            if (global.Notification.permission === "denied") {
                setNotifyStatus("Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur.", true);
                return;
            }

            global.Notification.requestPermission().then(function (permission) {
                if (permission === "granted") {
                    updateNotificationButton();
                    setNotifyStatus("Notifications activées.");
                    showAlertNotification();
                } else {
                    setNotifyStatus("Notifications non autorisées.", true);
                }
            }).catch(function () {
                setNotifyStatus("Impossible de demander la permission.", true);
            });
        });
    }

    async function load(location) {
        state.location = location;
        try {
            var data = await global.CampusWeather.fetchOverview(location.latitude, location.longitude);
            state.data = data;
            state.alerts = buildAlerts(location, data);
            global.CampusWeather.setLastLocation(location);
            renderAlerts();
        } catch (error) {
            var grid = byId("alertsGrid");
            if (grid) {
                grid.innerHTML = '<p class="empty-state">Impossible de charger les alertes. Vérifiez votre connexion.</p>';
            }
        }
    }

    async function init() {
        if (!global.CampusWeather) return;
        setupFilters();
        setupNotifications();

        var queryCity = global.CampusWeather.getQueryParam("city");
        if (queryCity) {
            try {
                var location = await global.CampusWeather.geocodeCity(queryCity);
                await load(location);
            } catch (error) {
                var grid = byId("alertsGrid");
                if (grid) grid.innerHTML = '<p class="empty-state">Ville introuvable.</p>';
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
