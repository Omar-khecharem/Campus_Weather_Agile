(function (global) {
    "use strict";

    function render(container, options) {
        if (!container || !global.CampusWeather) return;
        var opts = options || {};
        var favorites = global.CampusWeather.getFavorites();

        container.innerHTML = "";

        if (!favorites.length) {
            var empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "Aucune ville favorite. Recherchez une ville puis ajoutez-la depuis la page de recherche.";
            container.appendChild(empty);
            return;
        }

        favorites.forEach(function (location) {
            var chip = document.createElement("span");
            chip.className = "favorite-chip";

            var name = document.createElement("button");
            name.type = "button";
            name.className = "favorite-chip__name";
            name.textContent = location.name;
            name.title = "Afficher la météo de " + location.name;
            name.addEventListener("click", function () {
                if (typeof opts.onSelect === "function") opts.onSelect(location);
            });

            var remove = document.createElement("button");
            remove.type = "button";
            remove.className = "favorite-chip__remove";
            remove.setAttribute("aria-label", "Retirer " + location.name + " des favoris");
            remove.textContent = "×";
            remove.addEventListener("click", function (event) {
                event.stopPropagation();
                global.CampusWeather.removeFavorite(location);
                render(container, options);
            });

            chip.appendChild(name);
            chip.appendChild(remove);
            container.appendChild(chip);
        });
    }

    function add(location) {
        return global.CampusWeather ? global.CampusWeather.addFavorite(location) : [];
    }

    function remove(location) {
        return global.CampusWeather ? global.CampusWeather.removeFavorite(location) : [];
    }

    function isFavorite(location) {
        return global.CampusWeather ? global.CampusWeather.isFavorite(location) : false;
    }

    global.CampusFavorites = {
        render: render,
        add: add,
        remove: remove,
        isFavorite: isFavorite
    };
})(window);
