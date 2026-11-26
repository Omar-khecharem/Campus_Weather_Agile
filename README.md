# 🌤️ CampusWeather

Application web collaborative de prévisions météorologiques conçue pour les étudiants sur le campus universitaire.

---

## 👥 Équipe & Fonctionnalités (Sprint 1)

| Membre | User Story | Description | Statut |
| :--- | :--- | :--- | :---: |
| **Omar** | SCRUM-10 | Recherche de ville par son nom | ✅ Terminé |
| **Hayfa** | SCRUM-13 | Choix de l'unité (°C / °F) et conversion | ✅ Terminé |
| **Mosbah** | SCRUM-8 | Prévisions météo horaires (24h) | ✅ Terminé |
| **Mosbah** | SCRUM-9 | Prévisions météo sur 7 jours | ✅ Terminé |
| **Tesnim** | SCRUM-7 | Météo actuelle (ciel, température, icône) | ⏳ En cours |
| **Iyed** | SCRUM-22 | Résumé quotidien essentiel | ✅ Terminé |
| **Oumaima** | SCRUM-12 | Alertes météo importantes | ⏳ En cours |

---

## 📌 Détails des tâches de Mosbah (SCRUM-8 & SCRUM-9)

### ⏱️ SCRUM-8 : Prévisions Horaires
- Affichage dynamique et horizontal des 24 prochaines heures.
- Indication visuelle de l'heure courante (*"Actuel"*).
- Icône météo dynamique (codes standards WMO).
- Température horaire et probabilité de pluie (%) en temps réel.
- Défilement tactile et horizontal fluide.

### 📅 SCRUM-9 : Prévisions sur 7 Jours
- Liste ordonnée des 7 prochains jours avec les dates du calendrier en français.
- Icône météo et descriptif clair (ex: *Ciel dégagé*, *Averses*, etc.).
- Températures minimale et maximale de chaque journée.
- Badge d'alerte pluie si les précipitations sont supérieures à 20%.

---

## 🌡️ Détails de la tâche de Hayfa (SCRUM-13)

- Choix de l'unité **Celsius (°C)** ou **Fahrenheit (°F)** sur `pages/temperature-unit.html`.
- Préférence sauvegardée dans `localStorage` (clé `campusweather.temperatureUnit`), **Celsius par défaut**.
- Module partagé `pages/temperature-unit.js` (`CampusTemperature`) : lecture/sauvegarde de l'unité, conversion et formatage.
- Appliqué à : météo actuelle, recherche par ville, prévisions horaires, prévisions sur 7 jours et résumé quotidien.
- Les valeurs de l'API restent en Celsius ; la conversion `°F = (°C × 9/5) + 32` est faite uniquement à l'affichage.

---

## 🛠️ Technologies utilisées
- **HTML5** : Structure sémantique et accessible
- **CSS3** : Design responsive moderne avec cartes interactives
- **JavaScript (Vanilla)** : Consommation de l'API Open-Meteo & gestion de secours (offline)

---

## 🚀 Comment lancer le projet localement
1. Ouvrir le fichier `index.html` dans n'importe quel navigateur moderne.
2. Cliquer sur les cartes de navigation :
   - **Recherche par ville** (`pages/search-city.html`)
   - **Prévisions Horaires & 7 Jours** (`pages/forecast.html`)
   - **Temperature Unit** (`pages/temperature-unit.html`)
   - **Résumé du jour** (`pages/daily-summary.html`)
