(function (global) {
    "use strict";

    var inPages = /\/pages\//.test(global.location.pathname);
    var base = inPages ? "../" : "";
    var currentFile = global.location.pathname.split("/").pop() || "index.html";

    var links = [
        { id: "home", label: "Accueil", href: base + "index.html", file: "index.html" },
        { id: "current", label: "Météo actuelle", href: base + "pages/current-weather.html", file: "current-weather.html" },
        { id: "forecast", label: "Prévisions", href: base + "pages/forecast.html", file: "forecast.html" },
        { id: "search", label: "Recherche", href: base + "pages/search-city.html", file: "search-city.html" },
        { id: "alerts", label: "Alertes", href: base + "pages/weather-alerts.html", file: "weather-alerts.html" },
        { id: "units", label: "Unités", href: base + "pages/temperature-unit.html", file: "temperature-unit.html" }
    ];

    function isActive(link) {
        if (link.id === "home" && currentFile === "index.html") return true;
        return currentFile === link.file;
    }

    function createHeader() {
        var header = document.createElement("header");
        header.className = "site-header";

        var brand = document.createElement("a");
        brand.className = "site-brand";
        brand.href = base + "index.html";
        brand.setAttribute("aria-label", "CampusWeather - Accueil");
        brand.innerHTML = '<span class="site-brand__icon">🌤️</span><span class="site-brand__name">Campus<span>Weather</span></span>';

        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "site-menu-toggle";
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", "site-nav");
        toggle.innerHTML = '<span></span><span></span><span></span><span class="sr-only">Menu</span>';

        var nav = document.createElement("nav");
        nav.className = "site-nav";
        nav.id = "site-nav";
        nav.setAttribute("aria-label", "Navigation principale");

        links.forEach(function (link) {
            var anchor = document.createElement("a");
            anchor.href = link.href;
            anchor.textContent = link.label;
            anchor.className = "site-nav__link";
            if (isActive(link)) {
                anchor.classList.add("is-active");
                anchor.setAttribute("aria-current", "page");
            }
            nav.appendChild(anchor);
        });

        var unitSlot = document.createElement("div");
        unitSlot.className = "site-nav__unit";
        nav.appendChild(unitSlot);

        toggle.addEventListener("click", function () {
            var open = header.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", String(open));
        });

        nav.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                header.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
            }
        });

        header.appendChild(brand);
        header.appendChild(toggle);
        header.appendChild(nav);

        if (global.CampusTemperature && typeof global.CampusTemperature.mountToggle === "function") {
            global.CampusTemperature.mountToggle(unitSlot);
        }

        return header;
    }

    function createFooter() {
        var footer = document.createElement("footer");
        footer.className = "site-footer";
        footer.innerHTML = [
            '<div class="site-footer__inner">',
            '<p class="site-footer__brand">🌤️ <strong>CampusWeather</strong> — la météo de votre campus, en un seul endroit.</p>',
            '<nav class="site-footer__links" aria-label="Liens de pied de page">',
            '<a href="' + base + 'index.html">Accueil</a>',
            '<a href="' + base + 'pages/current-weather.html">Météo actuelle</a>',
            '<a href="' + base + 'pages/forecast.html">Prévisions</a>',
            '<a href="' + base + 'pages/search-city.html">Recherche</a>',
            '<a href="' + base + 'pages/weather-alerts.html">Alertes</a>',
            '<a href="' + base + 'pages/temperature-unit.html">Unités</a>',
            '</nav>',
            '<p class="site-footer__copy">© 2026 CampusWeather — projet Agile.</p>',
            '</div>'
        ].join("");
        return footer;
    }

    function mount() {
        var headerSlot = document.getElementById("site-header");
        var footerSlot = document.getElementById("site-footer");
        var header = createHeader();
        var footer = createFooter();

        if (headerSlot) {
            headerSlot.replaceWith(header);
        } else {
            document.body.insertBefore(header, document.body.firstChild);
        }

        if (footerSlot) {
            footerSlot.replaceWith(footer);
        } else {
            document.body.appendChild(footer);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mount);
    } else {
        mount();
    }
})(window);
