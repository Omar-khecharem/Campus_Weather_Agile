# CampusWeather — Sprint 2

## 0. Résumé express

- **6 membres** : Omar, Hayfa, Tassnim, Oumaima, Iyed, Mosbah.
- **6 tickets Jira** : `SCRUM-23` à `SCRUM-28`.
- **6 commits Git** : **1 ticket = 1 commit = 1 membre**.
- **6 Merge Requests** : une par membre, vers `main`.
- **Total** : 40 story points.

Chaque membre apporte une **nouvelle contribution fonctionnelle** pour le Sprint 2, pas seulement une reprise du Sprint 1.

| Membre | Ticket | Nouvelle contribution | Branche | Commit |
| :--- | :--- | :--- | :--- | :--- |
| **Omar** | `SCRUM-23` | Socle partagé + cache météo hors ligne + design system | `feature/SCRUM-23-shared-core-cache` | `SCRUM-23: add shared weather core, offline cache and design system` |
| **Tassnim** | `SCRUM-24` | Dashboard premium + assistant IA contextuel | `feature/SCRUM-24-premium-dashboard-ai` | `SCRUM-24: build premium dashboard with weather-aware AI assistant` |
| **Hayfa** | `SCRUM-25` | Prévisions pleine largeur + graphique de tendance 24 h | `feature/SCRUM-25-forecast-trend` | `SCRUM-25: add full-width forecast and 24h temperature trend` |
| **Iyed** | `SCRUM-26` | Recherche + favoris + résumé + historique des recherches | `feature/SCRUM-26-search-recent` | `SCRUM-26: add recent searches with favorites and daily summary` |
| **Oumaima** | `SCRUM-27` | Alertes françaises dynamiques + notifications navigateur | `feature/SCRUM-27-alerts-notifications` | `SCRUM-27: localize alerts and add browser notifications` |
| **Mosbah** | `SCRUM-28` | Préférences + export/import des données + QA | `feature/SCRUM-28-preferences-backup` | `SCRUM-28: add data backup and finalize preferences documentation` |

> Les clés `SCRUM-23` à `SCRUM-28` sont des exemples. Utiliser les prochains numéros libres dans Jira.

**Ordre conseillé des merge :** Omar → Tassnim → Hayfa → Iyed → Oumaima → Mosbah.

---

## 1. Objectif du Sprint 2

Le Sprint 1 a livré les pages séparées. Le Sprint 2 ajoute de **nouvelles fonctionnalités** tout en unifiant l'application :

- un cache météo local pour accélérer les pages et supporter les coupures réseau ;
- un assistant IA qui répond à partir de la météo réellement chargée ;
- un graphique de tendance des températures sur 24 h ;
- un historique des recherches récentes ;
- des notifications navigateur pour les alertes actives ;
- une sauvegarde/restauration des données utilisateur ;
- une documentation et une QA finales pour les 6 membres.

---

## 2. Équipe, rôles et contributions

| Membre | Rôle principal | Nouvelle contribution | Ticket |
| :--- | :--- | :--- | :--- |
| **Omar** | Socle technique, navigation, design system | Cache local des réponses météo + fallback hors ligne | `SCRUM-23` |
| **Tassnim** | Dashboard, favoris, géolocalisation, IA | Assistant IA contextuel basé sur la météo chargée | `SCRUM-24` |
| **Hayfa** | Météo actuelle et prévisions | Graphique SVG de tendance sur 24 h | `SCRUM-25` |
| **Iyed** | Recherche, favoris, résumé quotidien | Historique des recherches récentes | `SCRUM-26` |
| **Oumaima** | Alertes météo et icônes | Notifications navigateur pour les alertes actives | `SCRUM-27` |
| **Mosbah** | Unités, documentation et QA | Export/import des données utilisateur | `SCRUM-28` |

---

## 3. Definition of Done

Une tâche est terminée lorsque :

- le code fonctionne dans un navigateur moderne ;
- les fichiers JavaScript passent `node --check` ;
- aucun lien interne ne renvoie vers un fichier inexistant ;
- aucun identifiant HTML n'est dupliqué ;
- la page est responsive (mobile, tablette, desktop) ;
- aucune erreur console bloquante n'apparaît ;
- le ticket Jira est passé en **Terminé** ;
- la branche est poussée sur GitLab ;
- la Merge Request est créée et validée ;
- **1 ticket = 1 commit** : aucun commit supplémentaire avant le merge.

---

## 4. Sprint Backlog

| ID | Epic | Ticket | Assigné | Priorité | Points | Dépend de |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `SCRUM-23` | EPIC-1 — Socle & dashboard | Socle partagé, cache hors ligne et design system | Omar | Highest | 8 | — |
| `SCRUM-24` | EPIC-1 — Socle & dashboard | Dashboard premium et assistant IA contextuel | Tassnim | Highest | 8 | `SCRUM-23` |
| `SCRUM-25` | EPIC-2 — Intégration & alertes | Météo actuelle, prévisions pleine largeur et graphique 24 h | Hayfa | High | 8 | `SCRUM-23` |
| `SCRUM-26` | EPIC-2 — Intégration & alertes | Recherche, favoris, résumé et historique récent | Iyed | High | 8 | `SCRUM-23` |
| `SCRUM-27` | EPIC-2 — Intégration & alertes | Alertes françaises dynamiques et notifications navigateur | Oumaima | High | 5 | `SCRUM-23` |
| `SCRUM-28` | EPIC-2 — Intégration & alertes | Unités, export/import des données et QA | Mosbah | Medium | 3 | `SCRUM-23`, `SCRUM-25`, `SCRUM-26`, `SCRUM-27` |

**Total : 40 story points.**

### 4.1 Répartition de la charge

| Membre | Tickets | Points | Commits |
| :--- | :--- | :---: | :---: |
| Omar | `SCRUM-23` | 8 | 1 |
| Tassnim | `SCRUM-24` | 8 | 1 |
| Hayfa | `SCRUM-25` | 8 | 1 |
| Iyed | `SCRUM-26` | 8 | 1 |
| Oumaima | `SCRUM-27` | 5 | 1 |
| Mosbah | `SCRUM-28` | 3 | 1 |
| **Total** | **6 tickets** | **40** | **6** |

---

## 5. Répartition des commits

| Membre | Ticket | Branche | Fichiers principaux | Message de commit |
| :--- | :--- | :--- | :--- | :--- |
| **Omar** | `SCRUM-23` | `feature/SCRUM-23-shared-core-cache` | `js/weather-core.js`, `js/temperature.js`, `js/layout.js`, `css/app.css` | `SCRUM-23: add shared weather core, offline cache and design system` |
| **Tassnim** | `SCRUM-24` | `feature/SCRUM-24-premium-dashboard-ai` | `index.html`, `js/dashboard.js`, `js/favorites.js`, `js/geolocation.js`, `js/campus-tips.js`, `js/ai-assistant.js` | `SCRUM-24: build premium dashboard with weather-aware AI assistant` |
| **Hayfa** | `SCRUM-25` | `feature/SCRUM-25-forecast-trend` | `pages/current-weather.html`, `pages/current-weather.js`, `pages/forecast.html`, `pages/forecast.js`, `css/forecast.css` | `SCRUM-25: add full-width forecast and 24h temperature trend` |
| **Iyed** | `SCRUM-26` | `feature/SCRUM-26-search-recent` | `pages/search-city.html`, `pages/search-city.js`, `pages/daily-summary.html`, `pages/daily-summary.js`, `css/search.css` | `SCRUM-26: add recent searches with favorites and daily summary` |
| **Oumaima** | `SCRUM-27` | `feature/SCRUM-27-alerts-notifications` | `pages/weather-alerts.html`, `pages/weather-alerts.js`, `css/alerts.css` | `SCRUM-27: localize alerts and add browser notifications` |
| **Mosbah** | `SCRUM-28` | `feature/SCRUM-28-preferences-backup` | `pages/temperature-unit.html`, `pages/preferences.js`, `css/preferences.css`, `README.md`, `SPRINT-2.md`, suppression de `pages/temperature-unit.js` | `SCRUM-28: add data backup and finalize preferences documentation` |

> Les styles du dashboard et de l'assistant IA sont inclus dans `css/app.css`, ajouté par Omar au `SCRUM-23`. Tassnim se concentre sur la structure HTML et la logique JavaScript.

---

## 6. Tickets Jira détaillés

### 6.1 SCRUM-23 — Socle partagé, cache hors ligne et design system

```text
Type: Task
Epic: EPIC-1 — Socle technique & dashboard
Summary: [Socle] Socle partagé, cache hors ligne et design system
Assignee: Omar
Story Points: 8
Priority: Highest
Labels: sprint-2, core, cache, offline, design-system
Component: Socle
Sprint: Sprint 2

Description:
Contexte:
Les pages du Sprint 1 dupliquent les appels API et ne fonctionnent pas correctement si le réseau est lent ou indisponible.

Objectif:
Créer un socle commun avec un cache local des réponses météo et un design system partagé.

À faire:
- Créer js/weather-core.js :
  - codes WMO et icônes ;
  - géocodage ;
  - fetchCurrent, fetchOverview, fetchForecast ;
  - localStorage : dernière ville, favoris et recherches récentes ;
  - cache local des réponses API avec expiration de 10 minutes ;
  - fallback automatique sur le cache en cas d'erreur réseau ;
  - indicateur isLastFetchCached() pour les pages.
- Créer js/temperature.js : module °C/°F partagé.
- Créer js/layout.js : header, footer, navigation active, menu mobile.
- Ajouter le design system dans css/app.css.
- Vérifier que les pages peuvent charger les modules sans erreur.

Critères d'acceptation:
- Le socle est utilisable par toutes les pages.
- Le cache fonctionne avec une expiration de 10 minutes.
- En cas d'erreur réseau, les données en cache sont utilisées.
- La navigation est injectée automatiquement.
- Le bouton °C/°F fonctionne.
- Les fichiers JS passent node --check.
- Le rendu est responsive.
- Aucune erreur console.

Fichiers:
- js/weather-core.js (nouveau)
- js/temperature.js (nouveau)
- js/layout.js (nouveau)
- css/app.css (nouveau)

Commit attendu:
SCRUM-23: add shared weather core, offline cache and design system
```

---

### 6.2 SCRUM-24 — Dashboard premium et assistant IA contextuel

```text
Type: Task
Epic: EPIC-1 — Socle technique & dashboard
Summary: [Dashboard] Dashboard premium et assistant IA contextuel
Assignee: Tassnim
Story Points: 8
Priority: Highest
Labels: sprint-2, dashboard, favorites, geolocation, tips, ai
Component: Dashboard
Sprint: Sprint 2

Description:
Contexte:
L'index doit être la vitrine du projet. L'assistant IA existant répond avec des valeurs fixes, sans lien avec la météo réelle.

Objectif:
Créer un dashboard premium et rendre l'assistant IA contextuel à partir de la météo chargée.

À faire:
- Ajouter une carte météo live : ville, date, icône, température, description.
- Afficher ressenti, humidité, vent et précipitations.
- Ajouter une recherche rapide vers search-city.html?city=...
- Ajouter un badge d'alertes.
- Prévoir #favoritesSection, #geolocationSection et #campusTipsSection.
- Condenser la grille de fonctionnalités à 6 cartes réelles.
- Créer js/dashboard.js : chargement, états, unité, dernière ville, contexte IA.
- Créer js/favorites.js : affichage, ajout, suppression, limite de 6, état vide.
- Créer js/geolocation.js : permission, chargement, succès, refus, erreur.
- Créer js/campus-tips.js : conseils selon pluie, froid, chaleur, vent et UV.
- Créer js/ai-assistant.js :
  - chat mock ;
  - suggestions ;
  - setContext() pour recevoir la météo réelle ;
  - réponses adaptées à la température, la pluie, le vent et les UV ;
  - indicateur de saisie.
- Ajouter la section « Assistant Campus IA » dans index.html.
- Afficher « données en cache » dans le statut si le cache est utilisé.

Critères d'acceptation:
- L'index affiche la météo réelle de Campus Tunis.
- La recherche rapide redirige correctement.
- Les états chargement et erreur sont visibles.
- Les favoris persistent et peuvent être supprimés.
- La géolocalisation fonctionne et gère le refus.
- Les conseils changent selon la météo.
- L'assistant IA utilise les données météo chargées.
- Le design est nettement plus soigné et responsive.
- Aucune erreur console.

Fichiers:
- index.html
- js/dashboard.js (nouveau)
- js/favorites.js (nouveau)
- js/geolocation.js (nouveau)
- js/campus-tips.js (nouveau)
- js/ai-assistant.js (nouveau)

Commit attendu:
SCRUM-24: build premium dashboard with weather-aware AI assistant
```

---

### 6.3 SCRUM-25 — Météo actuelle, prévisions pleine largeur et graphique 24 h

```text
Type: Task
Epic: EPIC-2 — Intégration des pages & alertes
Summary: [Prévisions] Météo actuelle, prévisions pleine largeur et graphique 24 h
Assignee: Hayfa
Story Points: 8
Priority: High
Labels: sprint-2, integration, current-weather, forecast, chart, css
Component: Prévisions
Sprint: Sprint 2

Description:
Contexte:
Les prévisions existantes affichent des cartes horaires et quotidiennes, mais aucun graphique de tendance et la page n'exploite pas toute la largeur disponible.

Objectif:
Relier les pages au socle, afficher les prévisions en pleine largeur et ajouter un graphique de tendance sur 24 h.

À faire:
- current-weather.html / current-weather.js :
  - supprimer le <head> en double et les formulaires dupliqués ;
  - corriger les IDs dupliqués ;
  - supprimer la référence ../script.js ;
  - charger weather-core.js, temperature.js et layout.js ;
  - utiliser CampusWeather et CampusTemperature ;
  - ajouter un lien vers les prévisions de la même ville.
- forecast.html / forecast.js :
  - remplacer le dictionnaire WMO local par CampusWeather.getWeatherInfo ;
  - utiliser CampusWeather.fetchForecast ;
  - lire la ville depuis campusweather.lastLocation ;
  - afficher le nom de la ville sélectionnée ;
  - conserver les prévisions 24 h et 7 jours ;
  - conserver le mode de secours hors ligne.
- Ajouter un graphique SVG de tendance des températures sur 24 h :
  - ligne et zone de remplissage ;
  - points horaires ;
  - mise à jour automatique lors du changement °C/°F.
- Créer css/forecast.css :
  - prévisions en pleine largeur ;
  - max-width 1560px ;
  - graphique responsive.
- Charger css/forecast.css dans forecast.html.

Critères d'acceptation:
- La météo actuelle affiche les bonnes données.
- Les prévisions sont en pleine largeur.
- Le graphique 24 h s'affiche et reste lisible sur mobile.
- Le graphique se met à jour en °C/°F.
- La ville sélectionnée est respectée.
- Aucun ID dupliqué.
- Aucune référence 404.
- Le rendu est responsive.
- Aucune erreur console.

Fichiers:
- pages/current-weather.html
- pages/current-weather.js
- pages/forecast.html
- pages/forecast.js
- css/forecast.css (nouveau)

Commit attendu:
SCRUM-25: add full-width forecast and 24h temperature trend
```

---

### 6.4 SCRUM-26 — Recherche, favoris, résumé et historique récent

```text
Type: Task
Epic: EPIC-2 — Intégration des pages & alertes
Summary: [Recherche] Recherche, favoris, résumé et historique récent
Assignee: Iyed
Story Points: 8
Priority: High
Labels: sprint-2, integration, search, favorites, daily-summary, history
Component: Recherche
Sprint: Sprint 2

Description:
Contexte:
La recherche et le résumé quotidien utilisent encore leurs propres appels API. Aucun historique des villes recherchées n'est conservé.

Objectif:
Relier la recherche, les favoris et le résumé au socle, puis ajouter un historique des recherches récentes.

À faire:
- search-city.html / search-city.js :
  - supprimer la référence ../css/search-city.css ;
  - charger weather-core.js, temperature.js et layout.js ;
  - utiliser CampusWeather pour le géocodage et la météo ;
  - utiliser CampusTemperature pour l'affichage ;
  - ajouter le bouton « Ajouter aux favoris » ;
  - lire le paramètre ?city= ;
  - enregistrer la ville dans campusweather.lastLocation.
- Ajouter l'historique des recherches récentes :
  - stockage localStorage `campusweather.recentSearches` ;
  - 5 recherches maximum ;
  - affichage de puces cliquables sous le formulaire ;
  - bouton « Effacer » ;
  - ajout automatique après une recherche réussie.
- Créer css/search.css pour l'historique.
- daily-summary.html / daily-summary.js :
  - remplacer le dictionnaire WMO local ;
  - utiliser weather-core.js et temperature.js ;
  - lire la ville depuis campusweather.lastLocation ;
  - utiliser CampusTips.buildTips ;
  - ajouter layout.js.
- Vérifier que les favoris ajoutés depuis la recherche apparaissent sur le dashboard.

Critères d'acceptation:
- La recherche fonctionne et affiche la météo.
- Le bouton favori ajoute et retire la ville.
- Les 5 dernières recherches s'affichent et sont cliquables.
- Le bouton « Effacer » vide l'historique.
- La ville est partagée avec les autres pages.
- Le résumé quotidien affiche les bonnes données.
- Aucune référence 404.
- Le rendu est responsive.
- Aucune erreur console.

Fichiers:
- pages/search-city.html
- pages/search-city.js
- pages/daily-summary.html
- pages/daily-summary.js
- css/search.css (nouveau)

Commit attendu:
SCRUM-26: add recent searches with favorites and daily summary
```

---

### 6.5 SCRUM-27 — Alertes françaises dynamiques et notifications navigateur

```text
Type: Task
Epic: EPIC-2 — Intégration des pages & alertes
Summary: [Alertes] Alertes françaises dynamiques et notifications navigateur
Assignee: Oumaima
Story Points: 5
Priority: High
Labels: sprint-2, alerts, i18n, notifications, css, icons
Component: Alertes
Sprint: Sprint 2

Description:
Contexte:
La page alertes est en anglais, affiche des alertes statiques et les icônes sont mal dimensionnées. Aucune notification navigateur n'est proposée.

Objectif:
Traduire la page, générer les alertes depuis les données réelles, corriger les icônes et ajouter des notifications navigateur.

À faire:
- Traduire toute l'interface en français.
- Charger weather-core.js, temperature.js et layout.js.
- Utiliser CampusWeather.fetchOverview.
- Générer les alertes selon les seuils :
  - orage : codes WMO 95, 96, 99 ;
  - fortes pluies : probabilité >= 70 % ;
  - chaleur extrême : température maximale >= 35 °C ;
  - vent fort : vitesse >= 50 km/h ;
  - UV élevés : indice >= 8.
- Afficher le statut « Aujourd'hui » ou « À venir ».
- Conserver les filtres : Toutes, Aujourd'hui, À venir.
- Mettre à jour les compteurs.
- Gérer l'état vide et l'erreur de chargement.
- Ajouter un lien vers le dashboard.
- Créer css/alerts.css pour corriger la taille, l'alignement et le responsive des icônes.
- Ajouter une section « Notifications navigateur » :
  - bouton d'activation ;
  - demande de permission ;
  - notification pour la première alerte active ;
  - messages d'erreur si les notifications sont refusées ou indisponibles.
- Charger css/alerts.css dans weather-alerts.html.

Critères d'acceptation:
- La page est entièrement en français.
- Les alertes sont générées à partir des données réelles.
- Les filtres et compteurs fonctionnent.
- Les icônes sont correctement dimensionnées et alignées.
- Le bouton de notifications demande la permission.
- Une notification est envoyée s'il existe une alerte active.
- L'état vide et l'erreur sont gérés.
- Le rendu est responsive.
- Aucune erreur console.

Fichiers:
- pages/weather-alerts.html
- pages/weather-alerts.js (nouveau)
- css/alerts.css (nouveau)

Commit attendu:
SCRUM-27: localize alerts and add browser notifications
```

---

### 6.6 SCRUM-28 — Unités, export/import des données et QA

```text
Type: Task
Epic: EPIC-2 — Intégration des pages & alertes
Summary: [Préférences] Unités, export/import des données et QA
Assignee: Mosbah
Story Points: 3
Priority: Medium
Labels: sprint-2, preferences, temperature, backup, documentation, qa
Component: Documentation & QA
Sprint: Sprint 2

Description:
Contexte:
La page unités doit utiliser le module partagé. Il n'existe aucun moyen de sauvegarder ou restaurer les favoris et préférences de l'utilisateur.

Objectif:
Finaliser la page préférences, ajouter l'export/import des données et vérifier la documentation.

À faire:
- temperature-unit.html :
  - charger ../js/temperature.js ;
  - utiliser layout.js ;
  - afficher un aperçu météo avec la ville sélectionnée ;
  - vérifier le changement °C/°F.
- Créer pages/preferences.js :
  - logique de la page unités ;
  - export JSON des favoris, dernière ville, unité et recherches récentes ;
  - import JSON avec validation ;
  - messages de succès/erreur.
- Créer css/preferences.css pour la section de sauvegarde.
- Supprimer pages/temperature-unit.js devenu inutile.
- README.md :
  - mettre à jour l'équipe (6 membres) ;
  - mettre à jour les tickets et commits ;
  - ajouter les commandes Git par membre ;
  - ajouter le lien GitLab.
- SPRINT-2.md :
  - mettre à jour le backlog (6 tickets) ;
  - mettre à jour la répartition des commits ;
  - vérifier la cohérence des noms et messages.
- QA :
  - lancer node --check sur tous les fichiers JS ;
  - vérifier les liens internes ;
  - vérifier les IDs dupliqués ;
  - vérifier les accolades CSS ;
  - lancer un serveur local et vérifier les pages en HTTP 200 ;
  - tester le responsive 360 px, 768 px et 1280 px.

Critères d'acceptation:
- La page unités fonctionne avec le module partagé.
- L'export génère un fichier JSON valide.
- L'import restaure l'unité, les favoris, la dernière ville et les recherches récentes.
- Un fichier invalide affiche une erreur claire.
- La documentation mentionne les 6 membres et les nouvelles contributions.
- Les vérifications QA passent.
- Aucune erreur console.

Fichiers:
- pages/temperature-unit.html
- pages/preferences.js (nouveau)
- css/preferences.css (nouveau)
- README.md
- SPRINT-2.md
- pages/temperature-unit.js (supprimé)

Commit attendu:
SCRUM-28: add data backup and finalize preferences documentation
```

---

## 7. Commandes Git par membre

Dépôt GitLab : **https://gitlab.com/campusweather-team/campusweather**

### 7.1 Préparer le dépôt (une seule fois)

```bash
cd campusweather
git remote -v
git remote set-url origin https://gitlab.com/campusweather-team/campusweather.git
# Si aucun remote n'existe :
# git remote add origin https://gitlab.com/campusweather-team/campusweather.git
git checkout main
git pull origin main
```

> Après chaque `git push`, ouvrir une Merge Request :
> https://gitlab.com/campusweather-team/campusweather/-/merge_requests/new
> Source = branche du ticket, cible = `main`.

### 7.2 Omar — SCRUM-23

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-23-shared-core-cache

git add js/weather-core.js js/temperature.js js/layout.js css/app.css

git status
git commit -m "SCRUM-23: add shared weather core, offline cache and design system"
git push -u origin feature/SCRUM-23-shared-core-cache
```

### 7.3 Tassnim — SCRUM-24

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-24-premium-dashboard-ai

git add index.html js/dashboard.js js/favorites.js js/geolocation.js js/campus-tips.js js/ai-assistant.js

git status
git commit -m "SCRUM-24: build premium dashboard with weather-aware AI assistant"
git push -u origin feature/SCRUM-24-premium-dashboard-ai
```

### 7.4 Hayfa — SCRUM-25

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

### 7.5 Iyed — SCRUM-26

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

### 7.6 Oumaima — SCRUM-27

```bash
git checkout main
git pull origin main
git checkout -b feature/SCRUM-27-alerts-notifications

git add pages/weather-alerts.html pages/weather-alerts.js css/alerts.css

git status
git commit -m "SCRUM-27: localize alerts and add browser notifications"
git push -u origin feature/SCRUM-27-alerts-notifications
```

### 7.7 Mosbah — SCRUM-28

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

---

## 8. Créer les tickets dans Jira

### Étape 1 — Créer le sprint

1. Ouvrir le projet Jira `SCRUM`.
2. Aller dans **Backlog**.
3. Créer un sprint nommé **CampusWeather — Sprint 2**.
4. Définir les dates du sprint.

### Étape 2 — Créer les 6 tickets

Créer une tâche pour chaque ligne du tableau :

| Ticket | Summary | Assignee | Points | Priority |
| :--- | :--- | :--- | :---: | :--- |
| `SCRUM-23` | `[Socle] Socle partagé, cache hors ligne et design system` | Omar | 8 | Highest |
| `SCRUM-24` | `[Dashboard] Dashboard premium et assistant IA contextuel` | Tassnim | 8 | Highest |
| `SCRUM-25` | `[Prévisions] Météo actuelle, prévisions pleine largeur et graphique 24 h` | Hayfa | 8 | High |
| `SCRUM-26` | `[Recherche] Recherche, favoris, résumé et historique récent` | Iyed | 8 | High |
| `SCRUM-27` | `[Alertes] Alertes françaises dynamiques et notifications navigateur` | Oumaima | 5 | High |
| `SCRUM-28` | `[Préférences] Unités, export/import des données et QA` | Mosbah | 3 | Medium |

### Étape 3 — Ajouter les détails

Pour chaque ticket, copier le bloc correspondant de la section 6 dans la description Jira.

### Étape 4 — Lier les dépendances

- `SCRUM-24` dépend de `SCRUM-23`.
- `SCRUM-25` dépend de `SCRUM-23`.
- `SCRUM-26` dépend de `SCRUM-23`.
- `SCRUM-27` dépend de `SCRUM-23`.
- `SCRUM-28` dépend de `SCRUM-23`, `SCRUM-25`, `SCRUM-26` et `SCRUM-27`.

### Étape 5 — Démarrer le sprint

1. Ajouter les 6 tickets au sprint.
2. Vérifier que le total est de **40 points**.
3. Cliquer sur **Start sprint**.

---

## 9. Validation finale

### 9.1 Vérifications techniques

```bash
# Vérifier la syntaxe de tous les fichiers JS
Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }

# Lancer un serveur local
python -m http.server 8080
```

Ouvrir ensuite :

- `http://localhost:8080/index.html`
- `http://localhost:8080/pages/current-weather.html`
- `http://localhost:8080/pages/forecast.html`
- `http://localhost:8080/pages/search-city.html`
- `http://localhost:8080/pages/daily-summary.html`
- `http://localhost:8080/pages/weather-alerts.html`
- `http://localhost:8080/pages/temperature-unit.html`

### 9.2 Checklist fonctionnelle

- [ ] Le dashboard affiche la météo réelle.
- [ ] La recherche rapide fonctionne.
- [ ] Les favoris s'ajoutent, persistent et se suppriment.
- [ ] La géolocalisation fonctionne et gère le refus.
- [ ] Le changement °C/°F est partagé.
- [ ] La dernière ville est partagée.
- [ ] Les données en cache sont utilisées si le réseau échoue.
- [ ] L'assistant IA répond avec la météo chargée.
- [ ] Le graphique 24 h s'affiche et se met à jour en °C/°F.
- [ ] Les 5 recherches récentes s'affichent et sont cliquables.
- [ ] Le résumé quotidien affiche les conseils.
- [ ] Les alertes sont en français et dynamiques.
- [ ] Les icônes d'alertes sont bien dimensionnées.
- [ ] Les notifications navigateur fonctionnent.
- [ ] L'export/import des données fonctionne.
- [ ] La page unités fonctionne.
- [ ] Aucun lien 404.
- [ ] Aucun ID dupliqué.
- [ ] Aucune erreur console.
- [ ] Le rendu est responsive.

### 9.3 Checklist Git/Jira

- [ ] 6 tickets Jira créés et assignés.
- [ ] 6 branches Git créées.
- [ ] 6 commits avec les bons messages.
- [ ] 6 Merge Requests créées.
- [ ] Chaque MR est validée et mergée dans `main`.
- [ ] Le tableau Jira est à jour.

---

## 10. Scénario de démo

1. **Dashboard** : météo live, design premium, stats, cache, assistant IA contextuel.
2. **Recherche** : chercher une ville, l'ajouter aux favoris, montrer l'historique récent.
3. **Météo actuelle** : détails et lien vers les prévisions.
4. **Prévisions** : pleine largeur, graphique 24 h, 7 jours.
5. **Résumé quotidien** : conseils campus.
6. **Alertes** : filtres, compteurs, icônes corrigées, notification navigateur.
7. **Préférences** : basculer °C/°F, exporter puis importer les données.
8. **GitLab/Jira** : montrer les 6 MRs, les 6 tickets et le tableau de sprint.

---

## 11. Risques et plan B

| Risque | Impact | Plan B |
| :--- | :--- | :--- |
| API Open-Meteo indisponible | Pages météo vides | Utiliser le cache local et les données de secours |
| Cache trop ancien | Données obsolètes | Expiration automatique après 10 minutes |
| Conflit Git lors des merges | Retard | Respecter l'ordre des merges et faire `git pull` avant chaque branche |
| Commit supplémentaire par erreur | Règle 1 ticket = 1 commit cassée | Utiliser `git commit --amend` avant le merge |
| Géolocalisation refusée | Dashboard partiel | Utiliser la recherche manuelle de ville |
| Notifications refusées | Pas de notification | Afficher un message et laisser les alertes visibles |
| Fichier d'import invalide | Données non restaurées | Valider le JSON et afficher une erreur claire |
| Icônes d'alertes mal alignées | Rendu visuel | Vérifier css/alerts.css sur mobile et desktop |

---

## 12. Annexes

### 12.1 Liens

- GitLab : https://gitlab.com/campusweather-team/campusweather
- Merge Requests : https://gitlab.com/campusweather-team/campusweather/-/merge_requests
- Jira : projet `SCRUM`

### 12.2 Import CSV Jira (optionnel)

```csv
Summary,Issue Type,Assignee,Story Points,Priority,Labels
[Socle] Socle partagé cache hors ligne et design system,Task,Omar,8,Highest,sprint-2 core cache offline design-system
[Dashboard] Dashboard premium et assistant IA contextuel,Task,Tassnim,8,Highest,sprint-2 dashboard favorites geolocation tips ai
[Prévisions] Météo actuelle prévisions pleine largeur et graphique 24 h,Task,Hayfa,8,High,sprint-2 integration current-weather forecast chart css
[Recherche] Recherche favoris résumé et historique récent,Task,Iyed,8,High,sprint-2 integration search favorites daily-summary history
[Alertes] Alertes françaises dynamiques et notifications navigateur,Task,Oumaima,5,High,sprint-2 alerts i18n notifications css icons
[Préférences] Unités export/import des données et QA,Task,Mosbah,3,Medium,sprint-2 preferences temperature backup documentation qa
```

### 12.3 Rappel des clés localStorage

| Clé | Contenu |
| :--- | :--- |
| `campusweather.temperatureUnit` | `"C"` ou `"F"` |
| `campusweather.lastLocation` | Dernière ville ou position consultée |
| `campusweather.favorites` | Liste des villes favorites (6 maximum) |
| `campusweather.recentSearches` | 5 dernières recherches |
| `campusweather.cache.*` | Cache local des réponses API (10 minutes) |

---

*Document mis à jour pour une équipe de 6 membres — Sprint 2.*
