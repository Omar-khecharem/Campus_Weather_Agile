# CampusWeather

Application web collaborative de météo pour les étudiants du campus. Le projet est développé en HTML5, CSS3 et JavaScript natif, avec les données de l'API Open-Meteo.

## État du projet

Le projet est actuellement en **Sprint 2 : intégration, dashboard et cohérence**.

Le Sprint 1 a livré les fonctionnalités séparées (météo actuelle, prévisions, recherche, alertes, unités, résumé quotidien). Le Sprint 2 relie ces fonctionnalités dans une seule application cohérente :

- un socle JavaScript partagé ;
- un cache local des réponses météo pour accélérer les pages et gérer les coupures réseau ;
- une navigation commune sur toutes les pages ;
- un index transformé en tableau de bord météo en direct et haut de gamme ;
- des prévisions en pleine largeur avec un graphique de tendance sur 24 h ;
- une interface entièrement en français ;
- des modules communs pour les favoris, la géolocalisation et les conseils campus ;
- un historique des recherches récentes ;
- des alertes françaises dynamiques avec des icônes corrigées et des notifications navigateur ;
- un assistant IA contextuel basé sur la météo chargée ;
- un export/import des données utilisateur ;
- la suppression des doublons et des liens morts.

## Équipe

| Membre | Rôle principal |
| :--- | :--- |
| **Omar** | Socle technique, cache météo, navigation et design system |
| **Tassnim** | Dashboard premium, favoris, géolocalisation et assistant IA contextuel |
| **Hayfa** | Météo actuelle, prévisions pleine largeur et graphique 24 h |
| **Iyed** | Recherche, favoris, résumé quotidien et historique récent |
| **Oumaima** | Alertes françaises dynamiques, icônes et notifications navigateur |
| **Mosbah** | Préférences, export/import des données, documentation et QA |

## Fonctionnalités

| Fonctionnalité | Page | Description |
| :--- | :--- | :--- |
| Dashboard météo | `index.html` | Météo actuelle, recherche rapide, favoris, géolocalisation, conseils et assistant IA contextuel |
| Météo actuelle | `pages/current-weather.html` | Température, ressenti, humidité, vent et précipitations |
| Prévisions | `pages/forecast.html` | Prévisions 24 h, 7 jours et graphique de tendance |
| Recherche par ville | `pages/search-city.html` | Recherche mondiale, favoris et historique des recherches récentes |
| Résumé du jour | `pages/daily-summary.html` | Résumé essentiel et conseils avant les cours |
| Alertes météo | `pages/weather-alerts.html` | Alertes générées à partir des prévisions réelles et notifications navigateur |
| Préférences | `pages/temperature-unit.html` | Choix Celsius / Fahrenheit et export/import des données |
| Assistant Campus IA | `index.html` | Réponses simulées à partir de la météo chargée (mock data) |

## Architecture

```text
campusweather/
├── index.html                  # Dashboard principal
├── style.css                   # Styles historiques et composants existants
├── css/
│   ├── app.css                 # Design system, header/footer, dashboard, IA et harmonisation
│   ├── forecast.css            # Prévisions pleine largeur et graphique 24 h
│   ├── alerts.css              # Icônes, notifications et mise en page des alertes
│   ├── search.css              # Historique des recherches récentes
│   └── preferences.css         # Page préférences et sauvegarde des données
├── js/
│   ├── weather-core.js         # API Open-Meteo, cache local, codes WMO, localStorage, favoris
│   ├── temperature.js          # Module °C / °F partagé
│   ├── layout.js               # Navigation et footer communs
│   ├── dashboard.js            # Logique du dashboard
│   ├── favorites.js            # Module villes favorites
│   ├── geolocation.js          # Module géolocalisation
│   ├── campus-tips.js          # Conseils adaptés à la météo
│   └── ai-assistant.js         # Assistant IA contextuel (mock data)
├── pages/
│   ├── current-weather.html
│   ├── current-weather.js
│   ├── daily-summary.html
│   ├── daily-summary.js
│   ├── forecast.html
│   ├── forecast.js
│   ├── preferences.js          # Export/import des données utilisateur
│   ├── search-city.html
│   ├── search-city.js
│   ├── temperature-unit.html
│   ├── weather-alerts.html
│   └── weather-alerts.js
├── SPRINT-2.md                 # Backlog, tickets Jira et répartition des commits
└── README.md
```

## Modules partagés

### `js/weather-core.js`

Source unique de vérité pour :

- les codes météo WMO et leurs icônes ;
- le géocodage des villes ;
- la météo actuelle (`fetchCurrent`) ;
- le résumé météo (`fetchOverview`) ;
- les prévisions (`fetchForecast`) ;
- un cache local des réponses API avec expiration de 10 minutes ;
- un fallback automatique sur le cache en cas d'erreur réseau ;
- la lecture et l'écriture de `localStorage` ;
- la dernière ville consultée ;
- les villes favorites ;
- les recherches récentes ;
- la direction du vent et le formatage des dates.

### `js/temperature.js`

Gère la préférence °C / °F :

- clé `localStorage` : `campusweather.temperatureUnit` ;
- conversion uniquement à l'affichage ;
- événement `campusweather:unitchange` pour synchroniser toutes les pages ;
- bouton de bascule intégré à la navigation.

### `js/layout.js`

Injecte la navigation et le footer communs sur toutes les pages, avec :

- liens vers toutes les fonctionnalités ;
- page active mise en évidence ;
- menu responsive sur mobile ;
- bouton °C / °F partagé.

### `js/ai-assistant.js`

Module de démonstration de l'assistant Campus IA :

- réponses simulées en **mock data** ;
- contexte météo réel injecté par le dashboard (`setContext`) ;
- réponses adaptées à la température, la pluie, le vent et les UV ;
- suggestions de questions ;
- affichage des messages utilisateur et bot ;
- indicateur de saisie ;
- aucun appel à une API externe.

## Données partagées entre les pages

| Clé `localStorage` | Contenu |
| :--- | :--- |
| `campusweather.temperatureUnit` | `"C"` ou `"F"` |
| `campusweather.lastLocation` | Dernière ville ou position consultée |
| `campusweather.favorites` | Liste des villes favorites (6 maximum) |
| `campusweather.recentSearches` | 5 dernières recherches |
| `campusweather.cache.*` | Cache local des réponses API (10 minutes) |

## Lancer le projet

Aucune installation n'est nécessaire.

1. Ouvrir `index.html` dans un navigateur moderne.
2. Ou lancer un serveur local depuis la racine du projet :

```bash
python -m http.server 8080
```

Puis ouvrir `http://localhost:8080`.

## API utilisée

- Géocodage : `https://geocoding-api.open-meteo.com/v1/search`
- Météo et prévisions : `https://api.open-meteo.com/v1/forecast`

Les données sont fournies gratuitement par Open-Meteo. Les alertes affichées sont générées à partir de seuils météo et restent indicatives.

## Sprint 2 : tickets Jira et commits

Le Sprint 2 est découpé en **6 tickets Jira** et **6 commits**, soit **1 ticket et 1 commit par membre**. Chaque ticket apporte une **nouvelle contribution fonctionnelle**.

| Membre | Ticket Jira | Nouvelle contribution | Message de commit |
| :--- | :--- | :--- | :--- |
| **Omar** | `SCRUM-23` | Socle partagé, cache hors ligne et design system | `SCRUM-23: add shared weather core, offline cache and design system` |
| **Tassnim** | `SCRUM-24` | Dashboard premium et assistant IA contextuel | `SCRUM-24: build premium dashboard with weather-aware AI assistant` |
| **Hayfa** | `SCRUM-25` | Prévisions pleine largeur et graphique 24 h | `SCRUM-25: add full-width forecast and 24h temperature trend` |
| **Iyed** | `SCRUM-26` | Recherche, favoris, résumé et historique récent | `SCRUM-26: add recent searches with favorites and daily summary` |
| **Oumaima** | `SCRUM-27` | Alertes françaises dynamiques et notifications navigateur | `SCRUM-27: localize alerts and add browser notifications` |
| **Mosbah** | `SCRUM-28` | Préférences, export/import des données et QA | `SCRUM-28: add data backup and finalize preferences documentation` |

> Les clés `SCRUM-23` à `SCRUM-28` sont des exemples. Utiliser les prochains numéros libres dans Jira.

**Ordre conseillé des merge :** Omar → Tassnim → Hayfa → Iyed → Oumaima → Mosbah. Chaque branche doit être créée depuis `main` à jour après le merge précédent.

## Commandes Git par membre

Dépôt GitLab : **https://gitlab.com/campusweather-team/campusweather**

### 0. Préparer le dépôt (une seule fois)

```bash
cd campusweather
git remote -v
git remote set-url origin https://gitlab.com/campusweather-team/campusweather.git
# Si aucun remote n'existe :
# git remote add origin https://gitlab.com/campusweather-team/campusweather.git
git checkout main
git pull origin main
```

> Après chaque `git push`, ouvrir une Merge Request sur GitLab :
> https://gitlab.com/campusweather-team/campusweather/-/merge_requests/new
> Source = branche du ticket, cible = `main`.

### Omar — SCRUM-23

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-23-shared-core-cache

git add js/weather-core.js js/temperature.js js/layout.js css/app.css

git status
git commit -m "SCRUM-23: add shared weather core, offline cache and design system"
git push -u origin feature/SCRUM-23-shared-core-cache
```

### Tassnim — SCRUM-24

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-24-premium-dashboard-ai

git add index.html js/dashboard.js js/favorites.js js/geolocation.js js/campus-tips.js js/ai-assistant.js

git status
git commit -m "SCRUM-24: build premium dashboard with weather-aware AI assistant"
git push -u origin feature/SCRUM-24-premium-dashboard-ai
```

### Hayfa — SCRUM-25

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-25-forecast-trend

git add pages/current-weather.html pages/current-weather.js
git add pages/forecast.html pages/forecast.js css/forecast.css

git status
git commit -m "SCRUM-25: add full-width forecast and 24h temperature trend"
git push -u origin feature/SCRUM-25-forecast-trend
```

### Iyed — SCRUM-26

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-26-search-recent

git add pages/search-city.html pages/search-city.js
git add pages/daily-summary.html pages/daily-summary.js css/search.css

git status
git commit -m "SCRUM-26: add recent searches with favorites and daily summary"
git push -u origin feature/SCRUM-26-search-recent
```

### Oumaima — SCRUM-27

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-27-alerts-notifications

git add pages/weather-alerts.html pages/weather-alerts.js css/alerts.css

git status
git commit -m "SCRUM-27: localize alerts and add browser notifications"
git push -u origin feature/SCRUM-27-alerts-notifications
```

### Mosbah — SCRUM-28

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-28-preferences-backup

git add pages/temperature-unit.html pages/preferences.js css/preferences.css
git add README.md SPRINT-2.md
git add -A pages/temperature-unit.js

git status
git commit -m "SCRUM-28: add data backup and finalize preferences documentation"
git push -u origin feature/SCRUM-28-preferences-backup
```

> Règle importante : **un ticket = un commit**. Si une correction est nécessaire avant le merge, utiliser `git commit --amend` pour rester à 1 commit par membre.

Le détail complet des tickets, des fichiers et des critères d'acceptation se trouve dans `SPRINT-2.md`.

## Vérifications rapides

- Toutes les pages chargent `style.css` et `css/app.css`.
- Les pages prévisions, recherche, alertes et préférences chargent aussi leur CSS spécifique.
- Toutes les pages chargent `weather-core.js`, `temperature.js` et `layout.js`.
- L'index charge `ai-assistant.js` et injecte la météo réelle dans l'assistant.
- Le cache local fonctionne avec une expiration de 10 minutes.
- L'historique des recherches récentes est limité à 5 entrées.
- Les notifications navigateur demandent la permission avant l'envoi.
- L'export/import des données utilise un fichier JSON valide.
- Aucun lien interne ne pointe vers un fichier inexistant.
- Aucun identifiant HTML n'est dupliqué.
- Les fichiers JavaScript passent `node --check`.
- Le changement °C / °F est partagé entre les pages.
- La dernière ville consultée est partagée entre le dashboard, la météo actuelle, les prévisions, le résumé et les alertes.
