(function (global) {
    "use strict";

    var state = {
        chat: null,
        form: null,
        input: null,
        suggestions: null,
        busy: false,
        context: null
    };

    function normalize(text) {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function cityName() {
        if (state.context && state.context.location && state.context.location.name) {
            return state.context.location.name;
        }
        if (global.CampusWeather && typeof global.CampusWeather.getLastLocation === "function") {
            return global.CampusWeather.getLastLocation().name;
        }
        return "votre campus";
    }

    function setContext(context) {
        state.context = context && typeof context === "object" ? context : null;
    }

    function contextWeather() {
        return state.context && state.context.weather ? state.context.weather : null;
    }

    function formatTemp(celsius) {
        if (global.CampusTemperature && typeof global.CampusTemperature.format === "function") {
            return global.CampusTemperature.format(celsius);
        }
        return Number.isFinite(Number(celsius)) ? Math.round(Number(celsius)) + " °C" : "--";
    }

    function toNumberOrNull(value) {
        if (value === null || value === undefined || value === "") return null;
        var number = Number(value);
        return Number.isFinite(number) ? number : null;
    }

    function getMockResponse(question) {
        var text = normalize(question);
        var city = cityName();
        var weather = contextWeather();
        var temp = weather ? toNumberOrNull(weather.temp) : null;
        var min = weather ? toNumberOrNull(weather.min) : null;
        var max = weather ? toNumberOrNull(weather.max) : null;
        var rain = weather ? toNumberOrNull(weather.rain) : null;
        var wind = weather ? toNumberOrNull(weather.wind) : null;
        var uv = weather ? toNumberOrNull(weather.uv) : null;

        if (!text) {
            return "Posez-moi une question sur la météo, votre tenue ou votre trajet.";
        }

        if (/(bonjour|salut|hello|coucou)/.test(text)) {
            return "Bonjour ! Je peux vous conseiller sur la tenue, la pluie, le vent, les UV ou le trajet campus.";
        }

        if (/(pluie|parapluie|pleuvoir|averse|orage)/.test(text)) {
            if (rain === null) {
                return "Les données de pluie ne sont pas encore chargées. Consultez le dashboard pour la mise à jour.";
            }
            return "Pour " + city + ", le risque de pluie est de " + Math.round(rain) + " %. " +
                (rain >= 50 ? "Prenez un parapluie." : rain >= 20 ? "Gardez une veste imperméable." : "Le parapluie n'est pas indispensable.");
        }

        if (/(tenue|vetement|habit|froid|chaud|veste|manteau)/.test(text)) {
            if (temp === null) {
                return "Les températures ne sont pas encore chargées. Consultez le dashboard pour la mise à jour.";
            }
            var range = min !== null && max !== null
                ? " (min " + formatTemp(min) + " / max " + formatTemp(max) + ")"
                : "";
            return "À " + city + ", il fait actuellement " + formatTemp(temp) + range + ". " +
                (max !== null && max >= 30 ? "Prévoyez de l'eau et des vêtements légers." : min !== null && min <= 10 ? "Une veste chaude est conseillée." : "Une veste légère suffit.");
        }

        if (/(trajet|route|campus|bus|marche|velo|retard)/.test(text)) {
            if (rain === null && wind === null) {
                return "Les données de trajet ne sont pas encore chargées. Consultez le dashboard pour la mise à jour.";
            }
            var rainAdvice = rain !== null && rain >= 50 ? "La pluie peut ralentir le trajet." : "Le trajet campus est dégagé.";
            var windAdvice = wind !== null && wind >= 40 ? " Attention au vent fort." : "";
            return "Pour " + city + ", " + rainAdvice + windAdvice;
        }

        if (/(uv|soleil|creme|casquette|lunettes)/.test(text)) {
            if (uv === null) {
                return "L'indice UV n'est pas encore chargé. Consultez le dashboard pour la mise à jour.";
            }
            return "L'indice UV est de " + Math.round(uv) + " à " + city + ". " +
                (uv >= 6 ? "Crème solaire, lunettes et casquette recommandées." : "Une protection légère suffit.");
        }

        if (/(vent|rafale|tempete)/.test(text)) {
            if (wind === null) {
                return "Le vent n'est pas encore chargé. Consultez le dashboard pour la mise à jour.";
            }
            return "Le vent est d'environ " + Math.round(wind) + " km/h à " + city + ". " +
                (wind >= 40 ? "Attention aux objets légers." : "Rien d'inquiétant pour le campus.");
        }

        if (/(merci|super|parfait|top)/.test(text)) {
            return "Avec plaisir ! Bonne journée sur le campus.";
        }

        return "Je n'ai pas encore de réponse exacte pour cette question. Le dashboard et la page alertes restent les meilleures sources pour la météo du campus.";
    }

    function scrollToBottom() {
        if (state.chat) {
            state.chat.scrollTop = state.chat.scrollHeight;
        }
    }

    function createMessage(role, text) {
        var message = document.createElement("div");
        message.className = "ai-message ai-message--" + role;

        var avatar = document.createElement("span");
        avatar.className = "ai-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = role === "user" ? "🧑" : "🤖";

        var bubble = document.createElement("div");
        bubble.className = "ai-bubble";
        bubble.textContent = text;

        message.appendChild(avatar);
        message.appendChild(bubble);
        return message;
    }

    function appendMessage(role, text) {
        if (!state.chat) return;
        state.chat.appendChild(createMessage(role, text));
        scrollToBottom();
    }

    function showTyping() {
        if (!state.chat) return null;
        var message = document.createElement("div");
        message.className = "ai-message ai-message--bot ai-message--typing";

        var avatar = document.createElement("span");
        avatar.className = "ai-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = "🤖";

        var bubble = document.createElement("div");
        bubble.className = "ai-bubble";
        bubble.innerHTML = '<span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span>';

        message.appendChild(avatar);
        message.appendChild(bubble);
        state.chat.appendChild(message);
        scrollToBottom();
        return message;
    }

    function sendPrompt(rawText) {
        var text = String(rawText || "").trim();
        if (!text || state.busy) return;

        state.busy = true;
        appendMessage("user", text);
        if (state.input) state.input.value = "";

        var typing = showTyping();

        global.setTimeout(function () {
            if (typing && typing.parentNode) {
                typing.parentNode.removeChild(typing);
            }
            appendMessage("bot", getMockResponse(text));
            state.busy = false;
            if (state.input) state.input.focus();
        }, 650);
    }

    function bind() {
        state.chat = document.getElementById("aiChat");
        state.form = document.getElementById("aiForm");
        state.input = document.getElementById("aiInput");
        state.suggestions = document.getElementById("aiSuggestions");

        if (!state.chat || !state.form || !state.input) return;

        state.form.addEventListener("submit", function (event) {
            event.preventDefault();
            sendPrompt(state.input.value);
        });

        if (state.suggestions) {
            state.suggestions.addEventListener("click", function (event) {
                var button = event.target.closest("button[data-prompt]");
                if (!button) return;
                sendPrompt(button.dataset.prompt);
            });
        }
    }

    function init() {
        bind();
    }

    global.CampusAI = {
        init: init,
        getMockResponse: getMockResponse,
        sendPrompt: sendPrompt,
        setContext: setContext
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
