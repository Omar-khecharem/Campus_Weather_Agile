(function (global) {
    "use strict";

    var STORAGE_KEY = "campusweather.temperatureUnit";
    var DEFAULT_UNIT = "C";
    var CHANGE_EVENT = "campusweather:unitchange";
    var memoryUnit = DEFAULT_UNIT;

    function isValidUnit(unit) {
        return unit === "C" || unit === "F";
    }

    function getUnit() {
        try {
            var saved = global.localStorage.getItem(STORAGE_KEY);
            if (isValidUnit(saved)) {
                memoryUnit = saved;
                return saved;
            }
        } catch (error) {
            return isValidUnit(memoryUnit) ? memoryUnit : DEFAULT_UNIT;
        }
        return isValidUnit(memoryUnit) ? memoryUnit : DEFAULT_UNIT;
    }

    function notify(unit) {
        document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { unit: unit } }));
    }

    function setUnit(unit) {
        if (!isValidUnit(unit)) return getUnit();
        var previous = getUnit();
        memoryUnit = unit;
        try {
            global.localStorage.setItem(STORAGE_KEY, unit);
        } catch (error) {
            return unit;
        }
        if (previous !== unit) notify(unit);
        return unit;
    }

    function toggle() {
        return setUnit(getUnit() === "C" ? "F" : "C");
    }

    function onChange(callback) {
        document.addEventListener(CHANGE_EVENT, function (event) {
            callback(event.detail.unit);
        });
    }

    global.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY || event.key === null) {
            notify(getUnit());
        }
    });

    function toNumber(value) {
        if (value === null || value === undefined || value === "") return NaN;
        return Number(value);
    }

    function celsiusToFahrenheit(celsius) {
        return (celsius * 9 / 5) + 32;
    }

    function convert(celsius, unit) {
        var value = toNumber(celsius);
        if (!Number.isFinite(value)) return NaN;
        return (unit || getUnit()) === "F" ? celsiusToFahrenheit(value) : value;
    }

    function round(value, decimals) {
        var factor = Math.pow(10, decimals || 0);
        var rounded = Math.round(value * factor) / factor;
        return rounded === 0 ? 0 : rounded;
    }

    function symbol(unit) {
        return "°" + (unit || getUnit());
    }

    function formatValue(celsius, options) {
        var opts = options || {};
        var decimals = opts.decimals || 0;
        var value = convert(celsius, opts.unit);
        if (!Number.isFinite(value)) return "--";
        return String(round(value, decimals));
    }

    function format(celsius, options) {
        var opts = options || {};
        var value = formatValue(celsius, opts);
        if (value === "--") return "-- " + symbol(opts.unit);
        if (opts.symbol === false) return value + "°";
        return value + (opts.space === false ? "" : " ") + symbol(opts.unit);
    }

    function mountToggle(container, options) {
        if (!container) return null;
        var opts = options || {};
        var group = document.createElement("div");
        group.className = "unit-toggle";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", "Unité de température");

        ["C", "F"].forEach(function (unit) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "unit-toggle__btn";
            button.dataset.unit = unit;
            button.textContent = "°" + unit;
            button.addEventListener("click", function () {
                setUnit(unit);
            });
            group.appendChild(button);
        });

        function render() {
            var current = getUnit();
            group.querySelectorAll(".unit-toggle__btn").forEach(function (button) {
                var active = button.dataset.unit === current;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
        }

        onChange(render);
        render();
        container.appendChild(group);

        if (opts.floating) {
            group.classList.add("unit-toggle--floating");
            document.body.appendChild(group);
        }

        return group;
    }

    global.CampusTemperature = {
        STORAGE_KEY: STORAGE_KEY,
        DEFAULT_UNIT: DEFAULT_UNIT,
        getUnit: getUnit,
        setUnit: setUnit,
        toggle: toggle,
        onChange: onChange,
        convert: convert,
        celsiusToFahrenheit: celsiusToFahrenheit,
        symbol: symbol,
        formatValue: formatValue,
        format: format,
        mountToggle: mountToggle
    };
})(window);
