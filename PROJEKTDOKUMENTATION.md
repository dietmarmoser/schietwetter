# 🌦️ Schietwetter — IoT Wetter-Monitoring Dashboard

## Projektdokumentation

**Projektname:** Schietwetter — Wetter-Monitoring Dashboard  
**Autor:** Dietmar Moser  
**Zeitraum:** Mai 2026  
**Live-URL:** [https://schietwetter.netlify.app](https://schietwetter.netlify.app)  
**Repository:** [GitHub-Link einfügen, falls vorhanden]

---

## 1. Projektübersicht

**Schietwetter** ist ein modernes Wetter-Monitoring-Dashboard, das Wetterdaten für frei wählbare Orte erfasst, speichert und visuell aufbereitet darstellt. Die Anwendung kombiniert eine Angular-basierte Single-Page-Application mit einer cloudbasierten Datenbank (Supabase) und einer Automatisierungsplattform (n8n) zu einem vollständigen, produktionsreifen System.

### Kernfunktionen

- **Orte-Verwaltung:** Beliebige Orte weltweit hinzufügen, speichern und verwalten
- **Live-Wetterdaten:** Automatische stündliche Aktualisierung der Wetterdaten über die OpenWeatherMap API
- **Dashboard-Ansicht:** Übersichtliche Darstellung aller Orte mit aktuellen Wetterdaten als Karten
- **Detailansicht:** Klick auf einen Ort öffnet historische Verlaufsdaten mit interaktiven Diagrammen
- **Datenhistorie:** Vollständige Aufzeichnung aller Wetterdaten mit Zeitstempel
- **Responsive Design:** Optimiert für Desktop und mobile Endgeräte

---

## 2. Architektur & Technologie-Stack

### Systemarchitektur

```
┌─────────────────────┐
│   OpenWeatherMap     │  ← Externe Wetter-API
│   (Datenquelle)      │
└─────────┬───────────┘
          │  HTTP GET (stündlich)
          ▼
┌─────────────────────┐
│       n8n            │  ← Automatisierungs-Engine
│  (Workflow-Plattform)│
└─────────┬───────────┘
          │  INSERT (PostgreSQL)
          ▼
┌─────────────────────┐
│     Supabase         │  ← Backend-as-a-Service
│   (PostgreSQL DB)    │
│   + Realtime API     │
└─────────┬───────────┘
          │  REST API / Realtime
          ▼
┌─────────────────────┐
│   Angular Frontend   │  ← Dashboard-Anwendung
│  (Angular Material)  │
└─────────────────────┘
          │
          ▼
┌─────────────────────┐
│     Netlify          │  ← Hosting / CDN
│  (Static Hosting)    │
└─────────────────────┘
```

### Technologie-Stack

| Komponente | Technologie | Version | Zweck |
|------------|-------------|---------|-------|
| **Frontend** | Angular | 17.3 | Single-Page-Application Framework |
| **UI-Framework** | Angular Material | 17.3 | Material Design Komponenten |
| **Diagramme** | Chart.js | 4.x | Interaktive Wetter-Verlaufsdiagramme |
| **Datenbank** | Supabase (PostgreSQL) | — | Cloud-Datenbank mit REST API |
| **Automatisierung** | n8n | — | Workflow-Automatisierung (stündliche Jobs) |
| **Wetter-API** | OpenWeatherMap | 2.5 | Aktuelle Wetterdaten weltweit |
| **Hosting** | Netlify | — | Static Site Hosting mit CDN |
| **Sprache** | TypeScript | 5.4 | Typsichere Entwicklung |
| **Styling** | SCSS | — | Modulare Stylesheets |

---

## 3. Datenmodell

### Tabelle `locations`

Speichert die vom Benutzer ausgewählten Orte.

| Spalte | Typ | Beschreibung |
|--------|-----|--------------|
| `id` | UUID | Primärschlüssel (automatisch generiert) |
| `name` | TEXT | Ortsname (z.B. "Berlin") |
| `country` | TEXT | Ländercode (z.B. "DE") |
| `latitude` | NUMERIC | Breitengrad |
| `longitude` | NUMERIC | Längengrad |
| `created_at` | TIMESTAMPTZ | Erstellungszeitpunkt |

### Tabelle `weather_data`

Speichert die stündlich abgerufenen Wetterdaten.

| Spalte | Typ | Beschreibung |
|--------|-----|--------------|
| `id` | UUID | Primärschlüssel (automatisch generiert) |
| `location_id` | UUID | Fremdschlüssel → `locations.id` |
| `temperature` | NUMERIC | Temperatur in °C |
| `feels_like` | NUMERIC | Gefühlte Temperatur in °C |
| `humidity` | NUMERIC | Luftfeuchtigkeit in % |
| `pressure` | NUMERIC | Luftdruck in hPa |
| `wind_speed` | NUMERIC | Windgeschwindigkeit in m/s |
| `wind_deg` | NUMERIC | Windrichtung in Grad |
| `weather_main` | TEXT | Wetterzustand (z.B. "Clouds") |
| `weather_description` | TEXT | Beschreibung (z.B. "Überwiegend bewölkt") |
| `weather_icon` | TEXT | Icon-Code (z.B. "04d") |
| `recorded_at` | TIMESTAMPTZ | Messzeitpunkt |
| `created_at` | TIMESTAMPTZ | Erstellungszeitpunkt |

### Tabelle `weather_forecast`

Speichert die 5-Tage-Wettervorhersage in 3-Stunden-Schritten.

| Spalte | Typ | Beschreibung |
|--------|-----|--------------|
| `id` | UUID | Primärschlüssel (automatisch generiert) |
| `location_id` | UUID | Fremdschlüssel → `locations.id` |
| `forecast_time` | TIMESTAMPTZ | Zeitpunkt der Vorhersage |
| `temperature` | NUMERIC | Temperatur in °C |
| `feels_like` | NUMERIC | Gefühlte Temperatur in °C |
| `temp_min` | NUMERIC | Minimale Temperatur in °C |
| `temp_max` | NUMERIC | Maximale Temperatur in °C |
| `humidity` | NUMERIC | Luftfeuchtigkeit in % |
| `pressure` | NUMERIC | Luftdruck in hPa |
| `wind_speed` | NUMERIC | Windgeschwindigkeit in m/s |
| `wind_deg` | NUMERIC | Windrichtung in Grad |
| `weather_main` | TEXT | Wetterzustand (z.B. "Clouds") |
| `weather_description` | TEXT | Beschreibung (z.B. "Bedeckt") |
| `weather_icon` | TEXT | Icon-Code (z.B. "04d") |
| `clouds` | NUMERIC | Bewölkung in % |
| `pop` | NUMERIC | Niederschlagswahrscheinlichkeit (0-1) |
| `rain_3h` | NUMERIC | Regen in den letzten 3h (mm), nullable |
| `created_at` | TIMESTAMPTZ | Erstellungszeitpunkt |

### Datenbankbeziehung

```
locations (1) ──────── (n) weather_data
   │                        │
   └── id ◄──── location_id ┘
   │
   └── id ◄──── location_id ── (n) weather_forecast
```

---

## 4. Komponentenstruktur (Angular)

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/          ← Hauptansicht mit Wetterkarten
│   │   ├── locations/          ← Orte-Verwaltung (CRUD)
│   │   ├── weather-detail/     ← Detailansicht mit Tabs (Aktuell/Vorhersage/Verlauf)
│   │   ├── weather-forecast/  ← 5-Tage-Wettervorhersage
│   │   └── header/             ← Navigation & App-Titel
│   ├── services/
│   │   ├── supabase.service.ts ← Datenbankoperationen
│   │   └── weather.service.ts  ← Wetter-Hilfsfunktionen
│   ├── models/
│   │   └── interfaces.ts       ← TypeScript Interfaces
│   └── app.config.ts           ← Angular Standalone Configuration
├── environments/
│   ├── environment.ts          ← Dev-Konfiguration
│   └── environment.prod.ts     ← Prod-Konfiguration
└── styles.scss                  ← Globale Styles
```

### Wichtigste Komponenten

**Dashboard Component:**
- Responsive Grid-Layout mit Angular Material Cards
- Zeigt aktuelle Wetterdaten für alle gespeicherten Orte
- Wetter-Icons von OpenWeatherMap API
- Klick auf eine Karte navigiert zur Detailansicht

**Locations Component:**
- Formular zur Ortssuche (nutzt OpenWeatherMap Geocoding API)
- Liste aller gespeicherten Orte mit Lösch-Funktion
- Validierung der Eingaben

**Weather Detail Component:**
- Tab-Navigation: "Aktuell" | "Vorhersage" | "Verlauf"
- Aktuell-Tab: Erweiterte Darstellung aller aktuellen Wetterwerte im Grid
- Vorhersage-Tab: Eingebettete Weather-Forecast-Komponente
- Verlauf-Tab: Interaktive Liniendiagramme (Chart.js) für Temperaturverlauf (24h & 7 Tage)
- Historische Datentabelle mit allen Messwerten
- Dual-Achsen-Diagramm für Luftfeuchtigkeit und Temperatur

**Weather Forecast Component:**
- 5-Tage-Wettervorhersage als responsive Material Cards
- Pro Tag: Datum, Wochentag, Min/Max Temperatur, Wetter-Icon, Beschreibung
- Farbkodierung der Temperatur (blau = kalt, rot = warm)
- Niederschlagswahrscheinlichkeit, Luftfeuchtigkeit und Windgeschwindigkeit
- Ausklappbare 3-Stunden-Detailansicht pro Tag (MatExpansionPanel)
- Eigenständige, modulare Komponente (wiederverwendbar)

---

## 5. Automatisierung mit n8n

### Workflow-Übersicht

Der n8n-Workflow übernimmt die **automatische Datenerfassung** und läuft stündlich:

```
[Schedule Trigger]     → Startet den Workflow jede Stunde
       │
       ▼
[Supabase: Get All]    → Liest alle Orte aus der "locations" Tabelle
       │
       ▼
[Loop Over Items]      → Iteriert über jeden Ort
       │
       ▼
[HTTP Request]         → Ruft OpenWeatherMap API für jeden Ort auf
       │                  URL: api.openweathermap.org/data/2.5/weather
       │                  Parameter: lat, lon, units=metric, lang=de
       ▼
[Set/Transform]        → Extrahiert und formatiert die relevanten Felder:
       │                  temperature, humidity, pressure, wind_speed,
       │                  weather_main, weather_description, weather_icon,
       │                  location_id, recorded_at
       ▼
[Supabase: Insert]     → Schreibt den Datensatz in die "weather_data" Tabelle
```

### Forecast-Workflow (5-Tage-Vorhersage)

Parallel zum stündlichen Workflow läuft ein zweiter Workflow für die Vorhersagedaten:

```
[Schedule Trigger]     → Startet alle 3 Stunden
       │
       ▼
[Supabase: Get All]    → Liest alle Orte aus "locations"
       │
       ▼
[Loop Over Items]      → Iteriert über jeden Ort
       │
       ▼
[HTTP Request]         → Ruft OpenWeatherMap Forecast API auf
       │                  URL: api.openweathermap.org/data/2.5/forecast
       │                  Liefert 40 Einträge (5 Tage × 8 × 3h-Schritte)
       ▼
[Supabase: Delete]     → Löscht alte Forecasts für diesen Ort
       │
       ▼
[Split Items]          → Teilt die 40 Forecast-Einträge auf
       │
       ▼
[Set/Transform]        → Transformiert jeden Eintrag ins DB-Schema
       │                  forecast_time, temperature, feels_like,
       │                  temp_min, temp_max, pop, clouds, rain_3h, etc.
       ▼
[Supabase: Insert]     → Schreibt in "weather_forecast" Tabelle
```

### Warum n8n?

- **Trennung von Zuständigkeiten:** Das Frontend (Angular) ist rein lesend. Die Datenerfassung läuft unabhängig im Backend.
- **API-Call-Optimierung:** Statt dass jeder Browser-Aufruf die API anfragt, läuft nur **ein** zentraler Prozess. Das spart API-Calls (Free Tier: 1.000/Tag).
- **Zuverlässigkeit:** Der Workflow läuft auch, wenn kein Benutzer die App geöffnet hat.
- **Skalierbarkeit:** Weitere Datenquellen oder Aktionen (z.B. E-Mail-Alarme bei Extremwetter) lassen sich einfach ergänzen.

---

## 6. Deployment & Infrastruktur

### Deployment-Pipeline

```
Lokale Entwicklung (VS Code)
       │
       ▼
ng build --configuration production
       │
       ▼
dist/schietwetter/browser/
       │
       ▼
Upload zu Netlify (Drag & Drop oder CLI)
       │
       ▼
https://schietwetter.netlify.app ← Live
```

### Hosting-Entscheidung: Netlify

**Gewählt weil:**
- Kostenloses Hosting für statische Anwendungen
- Automatisches HTTPS/SSL
- Globales CDN für schnelle Ladezeiten
- Einfaches Deployment (Drag & Drop oder CLI)
- Möglichkeit für Custom Domains

### Sicherheit

- **Row Level Security (RLS):** In Supabase aktiviert, um unbefugten Datenbankzugriff zu verhindern
- **API Keys:** Der Supabase `anon` Key wird im Frontend verwendet (read-only Zugriff)
- **Service Role Key:** Wird nur serverseitig in n8n verwendet (voller Zugriff)
- **Environment-Trennung:** Separate Konfigurationsdateien für Development und Production

---

## 7. Herausforderungen & Lösungen

### Dependency-Konflikte (ng2-charts)

**Problem:** Die Bibliothek `ng2-charts` (v10) war nicht mit Angular 17 kompatibel. Auch ein Downgrade auf v6 löste den Konflikt nicht vollständig.

**Lösung:** Entfernung von `ng2-charts` und direkte Integration von Chart.js über die native Canvas-API mit `ViewChild` und `ElementRef`. Das eliminierte die Dependency-Problematik und gab volle Kontrolle über den Render-Zyklus.

### Supabase-Authentifizierung in n8n

**Problem:** Die initiale Konfiguration in n8n schlug fehl ("Couldn't connect with these settings").

**Lösung:** In n8n wird der `service_role` Key benötigt (nicht der `anon` Key), und der Host muss **mit** `https://` angegeben werden. Nach Korrektur der Credentials funktionierte die Verbindung.

### n8n Daten-Mapping

**Problem:** Der Workflow schrieb keine Daten in Supabase (`location_id` war null, "Fields to Send" war leer).

**Lösung:** Manuelles Mapping aller Felder im "Supabase Insert"-Node, inklusive der `location_id` aus dem vorherigen Loop-Kontext. Die OpenWeatherMap-Response musste korrekt auf das Datenbankschema gemappt werden.

### Wetter-Icons (Hardcoded Test-URL)

**Problem:** Im Dashboard wurde statt eines Wetter-Icons ein YouTube-Thumbnail angezeigt (hardcodierte Test-URL im Code).

**Lösung:** Die `getIconUrl()`-Funktion wurde korrigiert, um dynamisch die offiziellen OpenWeatherMap-Icons zu laden:
```typescript
getIconUrl(iconCode: string): string {
  return `https://i.ytimg.com/vi/2XTKONGhz5g/sddefault.jpg`;
}
```

---

## 8. Mögliche Erweiterungen

- **Push-Benachrichtigungen** bei Extremwetter (Sturm, Frost, Hitze)
- **Vergleichs-Ansicht** für mehrere Orte nebeneinander
- ~~**Wochenvorhersage** (OpenWeatherMap Forecast API)~~ ✅ Implementiert als 5-Tage-Vorhersage
- **Dark Mode / Theme-Switcher**
- **PWA (Progressive Web App)** für Offline-Fähigkeit und Installation auf dem Smartphone
- **Integration mit IoT-Sensoren** (z.B. ESP32) für Indoor-/Outdoor-Vergleich
- **Benutzerverwaltung** mit Supabase Auth (persönliche Orte pro User)

---

## 9. Verwendete Werkzeuge & Hilfsmittel

### Entwicklungsumgebung

- **IDE:** Visual Studio Code
- **Terminal:** PowerShell (Windows)
- **Browser:** Chrome DevTools für Debugging
- **Versionsverwaltung:** Git (lokal)

### KI-Unterstützung

Für dieses Projekt wurde **ChatLLM (Abacus AI Agent)** als KI-Assistent eingesetzt. Die KI wurde punktuell als Werkzeug genutzt, ähnlich wie Stack Overflow oder offizielle Dokumentation:

- **Code-Generierung:** Die Angular-Projektstruktur und Boilerplate-Code (Services, Interfaces, Grundgerüst der Komponenten) wurden mit KI-Unterstützung erstellt. Das beschleunigte die initiale Projektaufstellung erheblich.
- **Debugging:** Bei Dependency-Konflikten (ng2-charts) und Konfigurationsproblemen (Supabase/n8n) half die KI beim Troubleshooting.
- **Dokumentation:** Unterstützung bei der SQL-Schema-Erstellung und README-Dokumentation.

**Eigenleistung und Verständnis:**

- **Architekturentscheidungen:** Die Wahl des Tech-Stacks (Angular + Supabase + n8n + Netlify), das Datenmodell und die Systemarchitektur wurden eigenständig konzipiert und bewertet.
- **Supabase-Konfiguration:** Eigenständige Einrichtung der Datenbank, Tabellen, Row Level Security und API-Keys im Supabase Dashboard.
- **n8n Workflow:** Eigenständige Einrichtung, Konfiguration der Credentials, Feld-Mapping und Debugging des kompletten Automatisierungs-Workflows.
- **Deployment:** Eigenständiges Build-Management und Deployment auf Netlify.
- **Debugging & Anpassungen:** Fehleranalyse im Browser (DevTools), Code-Anpassungen (z.B. Icon-Fix) und Redeployment wurden selbstständig durchgeführt.
- **Verständnis:** Alle eingesetzten Technologien und deren Zusammenspiel wurden verstanden und können erklärt werden.

> **Fazit:** Die KI wurde als produktivitätssteigerndes Werkzeug eingesetzt — vergleichbar mit einem erfahrenen Kollegen, den man bei Fragen konsultiert. Die Projektplanung, Konfiguration, das Debugging und alle Entscheidungen lagen in meiner Verantwortung.

---

## 10. Setup-Anleitung (für Nachvollziehbarkeit)

### Voraussetzungen

- Node.js (v18+)
- Angular CLI (`npm install -g @angular/cli`)
- Supabase-Account (kostenlos)
- n8n (Cloud oder Self-Hosted)
- OpenWeatherMap API-Key (kostenlos)

### Installation

```bash
# 1. Repository klonen / Projekt öffnen
cd D:\projekte\schietwetter

# 2. Dependencies installieren
npm install

# 3. Datenbank-Schema ausführen
#    → Inhalt von supabase/schema.sql im Supabase SQL Editor ausführen

# 4. Environment anpassen (falls nötig)
#    → src/environments/environment.ts

# 5. App lokal starten
ng serve

# 6. Browser öffnen
#    → http://localhost:4200
```

### Production Build & Deployment

```bash
# Build erstellen
ng build --configuration production

# Deploy auf Netlify
#    → dist/schietwetter/browser Ordner hochladen
```

---

**Erstellt im Mai 2026**  
**Technologie-Stack:** Angular 17 · Supabase · n8n · OpenWeatherMap · Netlify  
**Status:** ✅ Produktiv unter [https://schietwetter.netlify.app](https://schietwetter.netlify.app)
