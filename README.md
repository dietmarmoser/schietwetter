# 🌧️ Schietwetter - Wetter-Dashboard

Ein Angular-basiertes Wetter-Dashboard mit Supabase-Backend und n8n-Automatisierung für stündliche Wetterdaten-Aktualisierung.

## ✨ Features

- **Orte-Verwaltung**: Orte suchen (via OpenWeatherMap Geocoding), hinzufügen und löschen
- **Wetter-Dashboard**: Übersichtliche Cards mit aktuellen Wetterdaten für alle gespeicherten Orte
<<<<<<< HEAD
- **Detailansicht**: Tab-basierte Ansicht mit Aktuell / Vorhersage / Verlauf
- **5-Tage-Vorhersage**: Wettervorhersage in 3-Stunden-Schritten mit Min/Max-Temperaturen, Niederschlagswahrscheinlichkeit und ausklappbaren Details
- **Historische Daten**: Tabelle mit allen gespeicherten Wetterdaten
- **Diagramme**: Temperaturverlauf mit Chart.js nativ (Temperatur, Luftfeuchtigkeit)
- **Automatische Aktualisierung**: n8n Workflows für stündliche Wetterdaten und 3-stündliche Vorhersagen
- **Responsive Design**: Optimiert für Desktop und Mobile (Angular Material)
- **Wetter-Icons**: Offizielle OpenWeatherMap Icons
- **Farbkodierte Temperaturen**: Visuelle Temperaturskala (blau = kalt, rot = warm)
=======
- **Detailansicht**: Ausführliche Wetterinformationen inkl. Temperaturverlauf (24h / 7 Tage)
- **Historische Daten**: Tabelle mit allen gespeicherten Wetterdaten
- **Diagramme**: Temperaturverlauf mit Chart.js nativ (Temperatur, Luftfeuchtigkeit)
- **Automatische Aktualisierung**: n8n Workflow holt stündlich Wetterdaten für alle Orte
- **Responsive Design**: Optimiert für Desktop und Mobile (Angular Material)
- **Wetter-Icons**: Offizielle OpenWeatherMap Icons
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb

## 🏗️ Architektur

```
┌─────────────┐     stündlich     ┌──────────────────┐
│    n8n       │ ───────────────► │  OpenWeatherMap   │
│  Workflow    │ ◄─────────────── │      API          │
└──────┬──────┘                   └──────────────────┘
       │ INSERT
       ▼
┌──────────────┐     SELECT      ┌──────────────────┐
│   Supabase   │ ◄────────────── │   Angular App    │
│  PostgreSQL  │ ───────────────► │  (Schietwetter)  │
└──────────────┘                  └──────────────────┘
```

**Wichtig:** Die Angular-App liest nur Daten aus Supabase. Das Schreiben der Wetterdaten erfolgt ausschließlich durch den n8n Workflow.

## 🚀 Setup

### Voraussetzungen
- Node.js (v18+)
- Angular CLI (`npm install -g @angular/cli`)
- Supabase Account
- n8n Instanz
- OpenWeatherMap API Key

### 1. Installation

```bash
cd schietwetter
npm install
```

### 2. Supabase-Konfiguration

1. Erstelle ein Supabase-Projekt (oder verwende ein bestehendes)
2. Führe das SQL-Schema im Supabase SQL Editor aus:

```bash
# Datei: supabase/schema.sql
```

Das Schema erstellt:
- `locations` - Tabelle für gespeicherte Orte
- `weather_data` - Tabelle für Wetterdaten (mit Foreign Key zu locations)
<<<<<<< HEAD
- `weather_forecast` - Tabelle für 5-Tage-Vorhersagen (mit Foreign Key zu locations)
- RLS Policies für öffentlichen Zugriff

Für die Forecast-Tabelle zusätzlich ausführen:
```bash
# Datei: supabase/forecast_schema.sql
```

=======
- RLS Policies für öffentlichen Zugriff

>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
3. Konfiguriere die Umgebungsvariablen in `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'DEINE_SUPABASE_URL',
  supabaseKey: 'DEIN_SUPABASE_ANON_KEY',
  openWeatherMapApiKey: 'DEIN_API_KEY'
};
```

### 3. App starten

```bash
ng serve
```

Die App ist dann unter `http://localhost:4200` erreichbar.

<<<<<<< HEAD
### 4. n8n Workflows einrichten

#### Workflow 1: Aktuelle Wetterdaten (stündlich)
=======
### 4. n8n Workflow einrichten

>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
1. Öffne deine n8n Instanz
2. Importiere den Workflow: `n8n/schietwetter-workflow.json`
3. Konfiguriere die **Supabase Credentials** in n8n:
   - Gehe zu Settings → Credentials → Add Credential → Supabase
   - Trage deine Supabase URL und Service Role Key ein
4. Ersetze `SUPABASE_CREDENTIAL_ID` in den Supabase-Nodes mit deiner Credential-ID
5. Aktiviere den Workflow

Der Workflow:
- Läuft **jede volle Stunde**
- Liest alle Orte aus der `locations`-Tabelle
- Ruft für jeden Ort die aktuellen Wetterdaten von OpenWeatherMap ab
- Speichert die Daten in der `weather_data`-Tabelle

<<<<<<< HEAD
#### Workflow 2: 5-Tage-Vorhersage (alle 3 Stunden)
1. Importiere den Workflow: `n8n/schietwetter-forecast-workflow.json`
2. Konfiguriere die gleichen Supabase Credentials
3. Ersetze `SUPABASE_CREDENTIAL_ID` in den Supabase-Nodes
4. Aktiviere den Workflow

Der Forecast-Workflow:
- Läuft **alle 3 Stunden** (parallel zum Hauptworkflow)
- Liest alle Orte aus der `locations`-Tabelle
- Ruft die OpenWeatherMap Forecast API ab (40 Einträge pro Ort)
- Löscht alte Forecast-Daten für jeden Ort
- Speichert neue Vorhersagedaten in der `weather_forecast`-Tabelle

=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
## 📡 OpenWeatherMap API

- **API Key**: Wird in `environment.ts` konfiguriert
- **Geocoding API**: Wird in der App zum Suchen von Orten verwendet
<<<<<<< HEAD
- **Current Weather API**: Wird vom n8n Workflow zum Abrufen der aktuellen Wetterdaten verwendet
- **5-Day Forecast API**: Wird vom n8n Forecast-Workflow für 5-Tage-Vorhersagen verwendet
=======
- **Current Weather API**: Wird vom n8n Workflow zum Abrufen der Wetterdaten verwendet
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
- **Einheiten**: Metrisch (°C, m/s)
- **Sprache**: Deutsch (`lang=de`)
- **Kostenlos-Plan**: 1.000 API-Calls/Tag

## 🗂️ Projektstruktur

```
schietwetter/
├── n8n/
<<<<<<< HEAD
│   ├── schietwetter-workflow.json           # n8n Workflow (stündlich)
│   └── schietwetter-forecast-workflow.json  # n8n Forecast-Workflow (alle 3h)
├── supabase/
│   ├── schema.sql                    # Datenbank-Schema (locations, weather_data)
│   └── forecast_schema.sql           # Forecast-Tabelle Schema
=======
│   └── schietwetter-workflow.json    # n8n Workflow
├── supabase/
│   └── schema.sql                    # Datenbank-Schema
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── dashboard/            # Wetter-Dashboard
│   │   │   ├── header/               # Navigation
│   │   │   ├── locations/            # Orte-Verwaltung
<<<<<<< HEAD
│   │   │   ├── weather-detail/       # Wetter-Detailansicht (Tabs)
│   │   │   └── weather-forecast/    # 5-Tage-Vorhersage
=======
│   │   │   └── weather-detail/       # Wetter-Detailansicht
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
│   │   ├── models/
│   │   │   ├── location.model.ts     # Location Interface
│   │   │   └── weather.model.ts      # WeatherData Interface
│   │   ├── services/
│   │   │   ├── supabase.service.ts   # Supabase CRUD
│   │   │   └── weather.service.ts    # Geocoding & Helpers
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   └── styles.scss
├── angular.json
├── package.json
└── README.md
```

## 📸 Screenshots

### Dashboard
> Zeigt alle gespeicherten Orte als Wetter-Cards mit Temperatur, Wetter-Icon und Kurzbeschreibung.

### Detailansicht
> Zeigt ausführliche Wetterinformationen inkl. Temperaturverlauf-Diagramm und Verlaufs-Tabelle.

### Orte-Verwaltung
> Suchformular für Orte mit Geocoding und Liste aller gespeicherten Orte.

## 🛠️ Technologien

- **Frontend**: Angular 17, Angular Material, Chart.js (nativ, ohne ng2-charts)
- **Backend**: Supabase (PostgreSQL)
- **Automatisierung**: n8n
- **API**: OpenWeatherMap
- **Styling**: Angular Material (Indigo-Pink Theme), SCSS

## ❓ Troubleshooting

### Dependency-Probleme bei `npm install`

Das Projekt nutzt **Chart.js direkt** (ohne den Angular-Wrapper `ng2-charts`), um Dependency-Konflikte zu vermeiden. Falls trotzdem Probleme auftreten:

```bash
# 1. Alles bereinigen
rm -rf node_modules package-lock.json

# 2. Neu installieren (legacy-peer-deps ist in .npmrc bereits aktiv)
npm install

# 3. Build testen
npm run build
```

### Warum kein ng2-charts?

`ng2-charts` hatte massive Peer-Dependency-Konflikte mit Angular 17 (`@angular/cdk@17`). Die Versionen 6.x, 7.x und 10.x waren alle inkompatibel. Die Lösung: Chart.js wird direkt über die Canvas-API angesprochen – stabiler, weniger Dependencies, gleiche Funktionalität.

### Windows-spezifische Probleme

Siehe [INSTALL.md](./INSTALL.md) für detaillierte Windows-Installationsanweisungen.

## 📄 Lizenz

MIT
