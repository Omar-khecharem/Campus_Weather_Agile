(function (global) {
    "use strict";

    function init(container, options) {
        if (!container) return;
        var opts = options || {};

        container.innerHTML = [
            '<p>Autorisez la localisation pour afficher la météo de votre position actuelle.</p>',
            '<button class="button button--primary" type="button">Utiliser ma position</button>',
            '<p class="geolocation-status" role="status" aria-live="polite"></p>'
        ].join("");

        var button = container.querySelector("button");
        var status = container.querySelector(".geolocation-status");

        if (!button || !status) return;

        button.addEventListener("click", function () {
            if (!global.navigator.geolocation) {
                status.textContent = "La géolocalisation n'est pas disponible dans ce navigateur.";
                return;
            }

            button.disabled = true;
            status.textContent = "Recherche de votre position...";

            global.navigator.geolocation.getCurrentPosition(
                function (position) {
                    var location = {
                        name: "Ma position",
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    };

                    if (global.CampusWeather) {
                        global.CampusWeather.setLastLocation(location);
                    }

                    status.textContent = "Position trouvée. Chargement de la météo...";
                    button.disabled = false;

                    if (typeof opts.onLocation === "function") {
                        opts.onLocation(location);
                    }
                },
                function (error) {
                    var messages = {
                        1: "Permission refusée. Vous pouvez rechercher une ville manuellement.",
                        2: "Position indisponible pour le moment.",
                        3: "La demande de position a expiré. Réessayez."
                    };
                    status.textContent = messages[error.code] || "Impossible de récupérer votre position.";
                    button.disabled = false;
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        });
    }

    global.CampusGeolocation = {
        init: init
    };
})(window);
