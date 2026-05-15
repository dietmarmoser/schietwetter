# 🌦️ Schietwetter Forecast-Workflow – Import-Anleitung

## Überblick

Dieser n8n-Workflow holt alle 3 Stunden die **5-Tage-Wettervorhersage** von OpenWeatherMap und speichert sie in Supabase. Er läuft **parallel** zum bestehenden stündlichen Wetter-Workflow.

### Workflow-Ablauf

```
Forecast Trigger (alle 3h)
  → Orte aus Supabase laden (getAll: locations)
    → Loop über Orte
      → OpenWeatherMap Forecast API (HTTP Request)
        → Alte Forecasts löschen (delete: weather_forecast)
          → Forecast-Einträge aufteilen (splitOut: list)
            → Forecast-Daten transformieren (Set: Manual Mapping)
              → Forecast in Supabase speichern (create: weather_forecast)
                → zurück zum Loop
```

---

## Schritt-für-Schritt Import

### 1. Datei importieren

1. Öffne deine n8n-Instanz
2. Klicke auf **"Add workflow"** (+ Button)
3. Klicke auf die drei Punkte (**⋮**) oben rechts → **"Import from File"**
4. Wähle die Datei: `schietwetter-forecast-workflow-fixed.json`
5. Der Workflow wird geladen

### 2. Supabase Credentials einrichten

⚠️ **WICHTIG:** Du musst die Supabase-Credentials in jedem Supabase-Node anpassen!

1. Klicke auf den Node **"Orte aus Supabase laden"**
2. Bei **"Credential"** → klicke auf **"Create New Credential"** oder wähle dein bestehendes Supabase-Konto
3. Falls neu:
   - **Host**: `https://zfwejtnlqdlgofmzzunc.supabase.co` (mit `https://`!)
   - **Service Role Secret**: Dein Service-Role-Key aus den Supabase API-Settings
4. Wiederhole das für:
   - **"Alte Forecasts löschen"**
   - **"Forecast in Supabase speichern"**

> 💡 **Tipp:** Wenn die Verbindung fehlschlägt, prüfe ob die URL mit `https://` beginnt!

### 3. Supabase-Tabelle anlegen

Falls noch nicht geschehen, führe das SQL in der Supabase SQL-Konsole aus:

```sql
-- Datei: supabase/forecast_schema.sql
CREATE TABLE IF NOT EXISTS weather_forecast (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  forecast_time TIMESTAMPTZ NOT NULL,
  temperature NUMERIC(5,2),
  feels_like NUMERIC(5,2),
  temp_min NUMERIC(5,2),
  temp_max NUMERIC(5,2),
  humidity INTEGER,
  pressure INTEGER,
  wind_speed NUMERIC(5,2),
  wind_deg INTEGER,
  weather_main TEXT,
  weather_description TEXT,
  weather_icon TEXT,
  clouds INTEGER,
  pop NUMERIC(3,2),
  rain_3h NUMERIC(5,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indizes
CREATE INDEX IF NOT EXISTS idx_forecast_location ON weather_forecast(location_id);
CREATE INDEX IF NOT EXISTS idx_forecast_time ON weather_forecast(forecast_time);
CREATE INDEX IF NOT EXISTS idx_forecast_location_time ON weather_forecast(location_id, forecast_time);

-- RLS aktivieren
ALTER TABLE weather_forecast ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read forecast" ON weather_forecast FOR SELECT USING (true);
CREATE POLICY "Public insert forecast" ON weather_forecast FOR INSERT WITH CHECK (true);
CREATE POLICY "Public delete forecast" ON weather_forecast FOR DELETE USING (true);
```

### 4. Workflow aktivieren

1. Klicke oben rechts auf den **Toggle-Schalter** um den Workflow zu aktivieren
2. Der Workflow läuft nun automatisch alle 3 Stunden

### 5. Manuell testen

1. Klicke auf **"Execute Workflow"** (roter Button)
2. Prüfe jeden Node einzeln auf grüne Häkchen ✅
3. Bei Fehlern: siehe Troubleshooting unten

---

## Erklärung der einzelnen Nodes

### 🕐 Forecast Trigger (alle 3h)
- **Typ:** Schedule Trigger
- **Cron:** `0 */3 * * *` (um 0:00, 3:00, 6:00, 9:00, ...)
- Startet den Workflow automatisch

### ⚡ Orte aus Supabase laden
- **Typ:** Supabase
- **Operation:** Get All
- **Tabelle:** `locations`
- Lädt alle gespeicherten Orte

### 🔄 Loop über Orte
- **Typ:** Split In Batches
- Iteriert über jeden Ort einzeln

### 🌐 OpenWeatherMap Forecast API
- **Typ:** HTTP Request
- **URL:** `https://api.openweathermap.org/data/2.5/forecast?lat=...&lon=...&appid=...&units=metric&lang=de`
- Liefert 40 Einträge (5 Tage × 8 pro Tag in 3h-Schritten)

### 🗑️ Alte Forecasts löschen
- **Typ:** Supabase
- **Operation:** Delete
- **Filter:** `location_id=eq.{UUID}`
- Löscht alle bestehenden Vorhersagen für den aktuellen Ort

### ✂️ Forecast-Einträge aufteilen
- **Typ:** Split Out
- **Feld:** `list`
- Teilt die 40 Einträge aus dem API-Response in einzelne Items auf

### ✏️ Forecast-Daten transformieren
- **Typ:** Set
- **Mode:** Manual Mapping (**NICHT JMESPath!**)
- Mappt die API-Daten auf die Spalten der `weather_forecast`-Tabelle:

| Feld | Expression | Quelle |
|------|-----------|--------|
| `location_id` | `{{ $('Loop über Orte').item.json.id }}` | Vom Ort-Loop |
| `forecast_time` | `{{ $json.dt_txt }}` | API Response |
| `temperature` | `{{ $json.main.temp }}` | API Response |
| `feels_like` | `{{ $json.main.feels_like }}` | API Response |
| `temp_min` | `{{ $json.main.temp_min }}` | API Response |
| `temp_max` | `{{ $json.main.temp_max }}` | API Response |
| `humidity` | `{{ $json.main.humidity }}` | API Response |
| `pressure` | `{{ $json.main.pressure }}` | API Response |
| `wind_speed` | `{{ $json.wind.speed }}` | API Response |
| `wind_deg` | `{{ $json.wind.deg }}` | API Response |
| `weather_main` | `{{ $json.weather[0].main }}` | API Response |
| `weather_description` | `{{ $json.weather[0].description }}` | API Response |
| `weather_icon` | `{{ $json.weather[0].icon }}` | API Response |
| `clouds` | `{{ $json.clouds.all }}` | API Response |
| `pop` | `{{ $json.pop }}` | API Response |
| `rain_3h` | `{{ $json.rain ? $json.rain['3h'] : null }}` | API Response |

### 💾 Forecast in Supabase speichern
- **Typ:** Supabase
- **Operation:** Create
- **Tabelle:** `weather_forecast`
- **Daten:** Auto-Map Input Data (übernimmt alle Felder vom Set-Node)

---

## Troubleshooting

### ❌ "Cannot read properties of undefined (reading 'execute')"
**Ursache:** Der "Daten transformieren"-Node verwendet den **JMESPath-Mode**.
**Lösung:** Verwende die **korrigierte Datei** (`schietwetter-forecast-workflow-fixed.json`), die Manual Mapping verwendet.

Falls du den Node manuell reparieren willst:
1. Öffne den "Forecast-Daten transformieren" Node
2. Ändere **Mode** von "JMESPath" auf **"Manual Mapping"**
3. Füge alle Felder einzeln hinzu (siehe Tabelle oben)

### ❌ "Couldn't connect with these settings"
**Ursache:** Supabase Host-URL fehlt `https://`.
**Lösung:** Host muss sein: `https://zfwejtnlqdlgofmzzunc.supabase.co`

### ❌ "null value in column 'location_id' violates not-null constraint"
**Ursache:** Die `location_id` wird nicht korrekt vom Loop-Node übernommen.
**Lösung:** Prüfe die Expression: `{{ $('Loop über Orte').item.json.id }}` — der Node-Name muss exakt mit dem Loop-Node übereinstimmen (inkl. Umlaute!).

### ❌ Keine Daten in der Tabelle
1. Prüfe ob die `weather_forecast`-Tabelle existiert (siehe SQL oben)
2. Prüfe ob Orte in `locations` gespeichert sind
3. Teste den HTTP-Request-Node einzeln — die API-Antwort sollte ein `list`-Array mit 40 Einträgen enthalten
4. Prüfe den OpenWeatherMap API-Key

### ❌ Workflow läuft, aber speichert keine Daten
1. Klicke auf jeden Node und prüfe den **Output**
2. Der "Forecast-Einträge aufteilen"-Node sollte 40 Items ausgeben
3. Der "Forecast-Daten transformieren"-Node sollte Items mit allen Feldern (location_id, temperature, etc.) ausgeben

---

## Unterschied: Alter vs. Neuer Workflow

| Aspekt | Alter Workflow (Fehler) | Neuer Workflow (Fixed) |
|--------|------------------------|----------------------|
| Transform-Mode | JMESPath ❌ | Manual Mapping ✅ |
| Fehler | "Cannot read properties of undefined" | Keiner |
| Datenweitergabe | Funktioniert nicht | Alle Felder korrekt gemappt |
| Datei | `schietwetter-forecast-workflow.json` | `schietwetter-forecast-workflow-fixed.json` |

---

## Dateien im Überblick

| Datei | Beschreibung |
|-------|-------------|
| `schietwetter-forecast-workflow-fixed.json` | ✅ Korrigierter Forecast-Workflow (diesen verwenden!) |
| `schietwetter-forecast-workflow.json` | ⚠️ Alter Workflow mit JMESPath-Fehler |
| `schietwetter-workflow.json` | ✅ Stündlicher Wetterdaten-Workflow (ebenfalls korrigiert) |
| `FORECAST_WORKFLOW_ANLEITUNG.md` | Diese Anleitung |
