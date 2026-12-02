(function (global) {
    "use strict";

    var DATA_VERSION = 1;
    var currentCelsius = null;
    var loadFailed = false;

    function byId(id) {
        return document.getElementById(id);
    }

    function setDataStatus(message, isError) {
        var status = byId("dataStatus");
        if (!status) return;
        status.textContent = message || "";
        status.classList.toggle("is-error", Boolean(isError));
    }

    function renderUnitPage() {
        if (!global.CampusTemperature) return;

        var celsiusBtn = byId("celsiusBtn");
        var fahrenheitBtn = byId("fahrenheitBtn");
        var temperatureEl = byId("temperature");
        var messageEl = byId("message");
        var formulaHint = byId("formulaHint");
        var unit = global.CampusTemperature.getUnit();

        if (celsiusBtn) {
            celsiusBtn.classList.toggle("selected", unit === "C");
            celsiusBtn.setAttribute("aria-pressed", String(unit === "C"));
        }

        if (fahrenheitBtn) {
            fahrenheitBtn.classList.toggle("selected", unit === "F");
            fahrenheitBtn.setAttribute("aria-pressed", String(unit === "F"));
        }

        if (messageEl) {
            messageEl.textContent = unit === "C"
                ? "Unité actuelle : Celsius (°C)"
                : "Unité actuelle : Fahrenheit (°F)";
        }

        if (formulaHint) {
            formulaHint.hidden = unit !== "F";
        }

        if (!temperatureEl) return;

        if (currentCelsius !== null) {
            temperatureEl.textContent = global.CampusTemperature.format(currentCelsius, { decimals: 1 });
        } else if (loadFailed) {
            temperatureEl.textContent = "Indisponible";
        } else {
            temperatureEl.textContent = "-- " + global.CampusTemperature.symbol();
        }
    }

    async function loadPreviewTemperature() {
        try {
            var data = await global.CampusWeather.fetchCurrent(
                global.CampusWeather.DEFAULT_LOCATION.latitude,
                global.CampusWeather.DEFAULT_LOCATION.longitude
            );
            var value = Number(data.current.temperature_2m);
            if (!Number.isFinite(value)) throw new Error("Température invalide");
            currentCelsius = value;
            loadFailed = false;
        } catch (error) {
            loadFailed = true;
        }
        renderUnitPage();
    }

    function exportData() {
        if (!global.CampusWeather || !global.CampusTemperature) return;

        var data = {
            version: DATA_VERSION,
            exportedAt: new Date().toISOString(),
            temperatureUnit: global.CampusTemperature.getUnit(),
            lastLocation: global.CampusWeather.getLastLocation(),
            favorites: global.CampusWeather.getFavorites(),
            recentSearches: typeof global.CampusWeather.getRecentSearches === "function"
                ? global.CampusWeather.getRecentSearches()
                : []
        };

        var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "campusweather-preferences.json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        global.setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);
        setDataStatus("Données exportées dans campusweather-preferences.json.");
    }

    function importData(file) {
        if (!file) return;

        var reader = new FileReader();
        reader.onload = function () {
            try {
                var data = JSON.parse(String(reader.result || "{}"));
                if (!data || typeof data !== "object") throw new Error("Format invalide");

                if (data.temperatureUnit && global.CampusTemperature) {
                    global.CampusTemperature.setUnit(data.temperatureUnit);
                }
                if (Array.isArray(data.favorites) && global.CampusWeather) {
                    global.CampusWeather.setFavorites(data.favorites);
                }
                if (data.lastLocation && global.CampusWeather) {
                    global.CampusWeather.setLastLocation(data.lastLocation);
                }
                if (Array.isArray(data.recentSearches) && global.CampusWeather &&
                    typeof global.CampusWeather.setRecentSearches === "function") {
                    global.CampusWeather.setRecentSearches(data.recentSearches);
                }

                setDataStatus("Données importées avec succès.");
                renderUnitPage();
            } catch (error) {
                setDataStatus("Fichier invalide. Utilisez un export CampusWeather.", true);
            }
        };
        reader.onerror = function () {
            setDataStatus("Impossible de lire le fichier.", true);
        };
        reader.readAsText(file);
    }

    function bind() {
        if (!global.CampusWeather || !global.CampusTemperature) return;

        var celsiusBtn = byId("celsiusBtn");
        var fahrenheitBtn = byId("fahrenheitBtn");
        var exportBtn = byId("exportDataBtn");
        var importInput = byId("importDataInput");

        if (celsiusBtn) {
            celsiusBtn.addEventListener("click", function () {
                global.CampusTemperature.setUnit("C");
                renderUnitPage();
            });
        }

        if (fahrenheitBtn) {
            fahrenheitBtn.addEventListener("click", function () {
                global.CampusTemperature.setUnit("F");
                renderUnitPage();
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener("click", exportData);
        }

        if (importInput) {
            importInput.addEventListener("change", function () {
                var file = importInput.files && importInput.files[0];
                importData(file);
                importInput.value = "";
            });
        }

        global.CampusTemperature.onChange(renderUnitPage);
        renderUnitPage();
        loadPreviewTemperature();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bind);
    } else {
        bind();
    }
})(window);
