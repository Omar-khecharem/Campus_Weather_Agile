/* =========================================
   HAYFA MENZLI - SCRUM-13
   Shared temperature unit (Celsius / Fahrenheit)

   STRATEGY (used by every page):
   - Open-Meteo always returns Celsius. Every page keeps the
     ORIGINAL Celsius value in memory and never reads a number
     back from the screen.
   - The conversion to Fahrenheit happens ONLY at display time,
     with CampusTemperature.format(celsiusValue).
   - So switching C -> F -> C can never convert twice, and the
     Celsius value is always restored exactly.
   - The preference is saved in localStorage and shared by all
     pages of the application.

   Usage in a page:
     <script src="temperature-unit.js"></script>   (before the page script)
     CampusTemperature.format(21.4)                -> "21 °C" or "71 °F"
     CampusTemperature.onChange(function () { ... re-render ... });
========================================= */

(function (global) {
    "use strict";

    var STORAGE_KEY = "campusweather.temperatureUnit";
    var DEFAULT_UNIT = "C";
    var CHANGE_EVENT = "campusweather:unitchange";

    // Used only if localStorage is blocked (private mode, etc.)
    var memoryUnit = DEFAULT_UNIT;

    function isValidUnit(unit) {
        return unit === "C" || unit === "F";
    }

    /* ---------- Saved preference ---------- */

    function getUnit() {
        try {
            var saved = global.localStorage.getItem(STORAGE_KEY);
            if (isValidUnit(saved)) {
                memoryUnit = saved;
                return saved;
            }
        } catch (error) {
            // localStorage unavailable: fall back to memory below
        }
        return isValidUnit(memoryUnit) ? memoryUnit : DEFAULT_UNIT;
    }

    function setUnit(unit) {
        if (!isValidUnit(unit)) {
            return getUnit();
        }

        var previous = getUnit();
        memoryUnit = unit;

        try {
            global.localStorage.setItem(STORAGE_KEY, unit);
        } catch (error) {
            console.warn("CampusWeather : préférence d'unité non sauvegardée.", error);
        }

        if (previous !== unit) {
            notify(unit);
        }
        return unit;
    }

    function notify(unit) {
        document.dispatchEvent(
            new CustomEvent(CHANGE_EVENT, { detail: { unit: unit } })
        );
    }

    function onChange(callback) {
        document.addEventListener(CHANGE_EVENT, function (event) {
            callback(event.detail.unit);
        });
    }

    // Another browser tab changed the preference
    global.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY || event.key === null) {
            notify(getUnit());
        }
    });

    /* ---------- Conversion & formatting ---------- */

    function toNumber(value) {
        if (value === null || value === undefined || value === "") {
            return NaN;
        }
        return Number(value);
    }

    // °F = (°C x 9/5) + 32
    function celsiusToFahrenheit(celsius) {
        return (celsius * 9 / 5) + 32;
    }

    // Numeric value in the chosen unit (NOT rounded) or NaN
    function convert(celsius, unit) {
        var value = toNumber(celsius);
        if (!Number.isFinite(value)) {
            return NaN;
        }
        return (unit || getUnit()) === "F" ? celsiusToFahrenheit(value) : value;
    }

    function round(value, decimals) {
        var factor = Math.pow(10, decimals || 0);
        var rounded = Math.round(value * factor) / factor;
        return rounded === 0 ? 0 : rounded; // avoids "-0"
    }

    function symbol(unit) {
        return "°" + (unit || getUnit());
    }

    // Number only (rounded) in the chosen unit, or "--"
    // options.decimals: digits kept (default 0)
    function formatValue(celsius, options) {
        var decimals = (options && options.decimals) || 0;
        var value = convert(celsius, options && options.unit);
        if (!Number.isFinite(value)) {
            return "--";
        }
        return String(round(value, decimals));
    }

    // Number + unit symbol, e.g. "21 °C" / "70 °F"
    // options.decimals: digits kept (default 0)
    // options.space: false -> "21°C" (default true -> "21 °C")
    // options.symbol: false -> only the number with a "°" ("21°")
    function format(celsius, options) {
        var opts = options || {};
        var value = formatValue(celsius, opts);
        if (value === "--") {
            return "-- " + symbol(opts.unit);
        }
        if (opts.symbol === false) {
            return value + "°";
        }
        return value + (opts.space === false ? "" : " ") + symbol(opts.unit);
    }

    /* ---------- Public API ---------- */

    global.CampusTemperature = {
        STORAGE_KEY: STORAGE_KEY,
        DEFAULT_UNIT: DEFAULT_UNIT,
        getUnit: getUnit,
        setUnit: setUnit,
        onChange: onChange,
        convert: convert,
        celsiusToFahrenheit: celsiusToFahrenheit,
        symbol: symbol,
        formatValue: formatValue,
        format: format
    };

})(window);
