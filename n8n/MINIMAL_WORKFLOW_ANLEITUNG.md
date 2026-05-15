# Schietwetter - Minimal Forecast Workflow

## Warum dieser Workflow?

Der bisherige Forecast-Workflow mit 9 Nodes (inkl. "Alte Forecasts löschen") blieb nach dem Delete-Node stehen. Die Ausführung erreichte die letzten Nodes (Transform + Insert) nicht mehr.

**Ursache:** Der Supabase-Delete-Node gibt nach dem Löschen eine andere Datenstruktur zurück als erwartet. Der nachfolgende SET-Node konnte die `list`-Daten nicht mehr finden, da der Delete-Output den vorherigen API-Response überschrieben hat.

**Lösung:** Dieser Minimal-Workflow **entfernt den Delete-Node komplett** und fokussiert sich auf das Wesentliche:
> Daten holen → Location ID injizieren → aufteilen → transformieren → speichern

---

## Workflow-Übersicht (8 Nodes)

```
Trigger → Supabase Get → Loop → HTTP API → SET (ID) → Split Out → SET (Transform) → Supabase Insert
  ↑                                                                                        |
  └────────────────────────────── Loop zurück ─────────────────────────────────────────────┘
```

### Node-für-Node-Erklärung

| # | Node | Typ | Funktion |
|---|------|-----|----------|
| 1 | **Forecast Trigger (alle 3h)** | Schedule Trigger | Cron: `0 */3 * * *` – startet alle 3 Stunden |
| 2 | **Orte aus Supabase laden** | Supabase (getAll) | Holt alle Einträge aus der `locations`-Tabelle |
| 3 | **Loop über Orte** | Split In Batches | Verarbeitet jeden Ort einzeln (Batch Size: 1) |
| 4 | **OpenWeatherMap Forecast API** | HTTP Request | GET auf `api.openweathermap.org/data/2.5/forecast` mit lat/lon/apikey |
| 5 | **Location ID hinzufügen** | Set (Manual) | **SCHLÜSSEL-NODE!** Holt `location_id` aus dem Loop-Kontext und packt sie mit dem `list`-Array zusammen |
| 6 | **Forecast-Einträge aufteilen** | Split Out | Teilt `list` (40 Einträge) in einzelne Items auf. `allOtherFields` → `location_id` bleibt erhalten! |
| 7 | **Forecast-Daten transformieren** | Set (Manual) | Mappt alle 16 Felder auf das `weather_forecast`-Schema |
| 8 | **Forecast in Supabase speichern** | Supabase (create) | Speichert jeden transformierten Eintrag in `weather_forecast` |

---

## Import-Anleitung

### 1. Workflow importieren
1. n8n öffnen
2. **Workflows** → **Add workflow** → **Import from File**
3. Datei: `schietwetter-forecast-minimal.json` auswählen
4. Importieren

### 2. Supabase Credentials einrichten
In **jedem** Supabase-Node (es gibt 2: "Orte laden" und "Forecast speichern"):
1. Node doppelklicken
2. Bei **Credential** → **Create New** oder bestehende auswählen
3. Einstellungen:
   - **Host**: `https://zfwejtnlqdlgofmzzunc.supabase.co` ⚠️ **MIT `https://` am Anfang!**
   - **Service Role Secret**: Dein Supabase Service Role Key (unter Settings → API → service_role secret)

### 3. Supabase-Tabelle prüfen
Die Tabelle `weather_forecast` muss existieren. Falls nicht, dieses SQL in Supabase ausführen:

```sql
CREATE TABLE IF NOT EXISTS weather_forecast (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    forecast_time TIMESTAMPTZ NOT NULL,
    temperature DECIMAL(5,2),
    feels_like DECIMAL(5,2),
    temp_min DECIMAL(5,2),
    temp_max DECIMAL(5,2),
    humidity INTEGER,
    pressure INTEGER,
    wind_speed DECIMAL(5,2),
    wind_deg INTEGER,
    weather_main VARCHAR(50),
    weather_description VARCHAR(100),
    weather_icon VARCHAR(10),
    clouds INTEGER,
    pop DECIMAL(3,2),
    rain_3h DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_forecast_location ON weather_forecast(location_id);
CREATE INDEX IF NOT EXISTS idx_forecast_time ON weather_forecast(forecast_time);

ALTER TABLE weather_forecast ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read" ON weather_forecast FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON weather_forecast FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete" ON weather_forecast FOR DELETE USING (true);
```

### 4. Testen
1. **Execute Workflow** klicken (manuell ausführen)
2. Erwartete Ergebnisse:
   - **Orte laden**: Alle Locations (z.B. 6 Items)
   - **Loop**: 1 Item pro Durchlauf
   - **API Call**: 1 JSON mit `list`-Array (40 Einträge)
   - **Location ID hinzufügen**: 1 Item mit `location_id` + `list`
   - **Split Out**: 40 Items (jedes mit `location_id`)
   - **Transform**: 40 Items mit 16 flachen Feldern
   - **Insert**: 40 neue Rows in `weather_forecast`

### 5. Aktivieren
Workflow auf **Active** schalten → läuft ab jetzt alle 3 Stunden automatisch.

---

## Warum kein Delete-Node?

### Das Problem
Der Delete-Node im vorherigen Workflow hat die Ausführung blockiert:
- Nach dem Delete war der Output nicht mehr kompatibel mit dem nachfolgenden SET-Node
- Die `list`-Daten aus dem API-Response gingen verloren
- Der Workflow blieb hängen oder produzierte leere Ergebnisse

### Die Konsequenz ohne Delete
Ohne Delete werden **neue Forecast-Einträge hinzugefügt**, ohne alte zu löschen. Das bedeutet:
- Die Tabelle wächst mit der Zeit
- Es können doppelte Forecast-Zeiten pro Location entstehen

### Lösung: Alte Forecasts separat löschen

#### Option A: Separater Cleanup-Workflow (empfohlen)
Erstelle einen **eigenen** n8n-Workflow, der z.B. täglich um 00:00 läuft:

```
Schedule Trigger (täglich) → Supabase: SQL Query
```

SQL für den Supabase-Node (mit "Execute Query" oder über HTTP Request):
```sql
DELETE FROM weather_forecast
WHERE created_at < NOW() - INTERVAL '2 days';
```

#### Option B: Supabase Database Function + Cron
In Supabase unter **SQL Editor** ausführen:

```sql
-- Funktion erstellen
CREATE OR REPLACE FUNCTION cleanup_old_forecasts()
RETURNS void AS $$
BEGIN
    DELETE FROM weather_forecast
    WHERE forecast_time < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql;

-- Optional: pg_cron Extension aktivieren (falls verfügbar)
-- SELECT cron.schedule('cleanup-forecasts', '0 */6 * * *', 'SELECT cleanup_old_forecasts()');
```

#### Option C: Manuell in Supabase
Im Supabase SQL Editor regelmäßig ausführen:
```sql
DELETE FROM weather_forecast WHERE forecast_time < NOW();
```

#### Option D: Delete VOR dem Loop (für Fortgeschrittene)
Wenn du den Delete-Node zurückhaben möchtest, platziere ihn **VOR** dem Loop (nach "Orte aus Supabase laden"):

```
Trigger → Orte laden → HTTP Request (DELETE alle Forecasts) → Loop → API → ...
```

Nutze dafür einen **HTTP Request Node** statt des Supabase-Nodes:
- Method: DELETE
- URL: `https://zfwejtnlqdlgofmzzunc.supabase.co/rest/v1/weather_forecast?forecast_time=lt.{{ $now.toISO() }}`
- Headers:
  - `apikey`: Dein Service Role Key
  - `Authorization`: `Bearer <Service Role Key>`

---

## Troubleshooting

### "Cannot read properties of undefined (reading 'execute')"
→ Ein Node verwendet JMESPath-Modus. Alle SET-Nodes müssen auf **Manual Mapping** stehen.

### "null value in column 'location_id' violates not-null constraint"
→ Die `location_id` kommt nicht an. Prüfe:
1. Ist der Node "Location ID hinzufügen" korrekt konfiguriert?
2. Steht Split Out auf `include: allOtherFields`?
3. Expression im Transform: `{{ $json.location_id }}` (NICHT `{{ $('Loop über Orte').item.json.id }}`)

### Supabase-Verbindung schlägt fehl
→ Host muss mit `https://` beginnen! Nicht nur `zfwejtnlqdlgofmzzunc.supabase.co`, sondern `https://zfwejtnlqdlgofmzzunc.supabase.co`

### Keine Daten in der Tabelle
1. Workflow manuell ausführen und jeden Node einzeln prüfen
2. Jeden Node anklicken → Output prüfen
3. Häufigster Fehler: Supabase Credentials nicht in allen Nodes konfiguriert

### Loop endet nicht / Endlosschleife
→ Prüfe ob "Forecast in Supabase speichern" korrekt zurück zu "Loop über Orte" verbunden ist (Connection zum **ersten** Input des Loop-Nodes, Index 0).

---

## Expression-Referenz

### Node 5: "Location ID hinzufügen"
| Feld | Expression | Erklärung |
|------|-----------|-----------|
| `location_id` | `={{ $('Loop über Orte').item.json.id }}` | Holt die ID des aktuellen Orts aus dem Loop-Kontext |
| `list` | `={{ $json.list }}` | Übernimmt das Forecast-Array aus dem API-Response |

**Alternative Expressions für `location_id` (falls die obige nicht funktioniert):**
- `={{ $node["Loop über Orte"].json.id }}`
- `={{ $items("Loop über Orte")[0].json.id }}`

### Node 7: "Forecast-Daten transformieren"
| Feld | Expression |
|------|-----------|
| `location_id` | `={{ $json.location_id }}` |
| `forecast_time` | `={{ $json.dt_txt }}` |
| `temperature` | `={{ $json.main.temp }}` |
| `feels_like` | `={{ $json.main.feels_like }}` |
| `temp_min` | `={{ $json.main.temp_min }}` |
| `temp_max` | `={{ $json.main.temp_max }}` |
| `humidity` | `={{ $json.main.humidity }}` |
| `pressure` | `={{ $json.main.pressure }}` |
| `wind_speed` | `={{ $json.wind.speed }}` |
| `wind_deg` | `={{ $json.wind.deg }}` |
| `weather_main` | `={{ $json.weather[0].main }}` |
| `weather_description` | `={{ $json.weather[0].description }}` |
| `weather_icon` | `={{ $json.weather[0].icon }}` |
| `clouds` | `={{ $json.clouds.all }}` |
| `pop` | `={{ $json.pop }}` |
| `rain_3h` | `={{ $json.rain ? $json.rain['3h'] : null }}` |

---

## Datenfluss-Visualisierung

```
[API Response]
    │
    ├── list: [{main:{temp:14}, weather:[{main:"Clouds"}], ...}, ...]  (40 Einträge)
    ├── city: {name: "Häusern", ...}
    └── ...

        ↓ SET: "Location ID hinzufügen"

[Neues Objekt]
    ├── location_id: "1f8f71c2-e021-40ef-9032-d8cb13531f8d"
    └── list: [{main:{temp:14}, ...}, ...]  (40 Einträge)

        ↓ Split Out: "list" mit allOtherFields

[40 einzelne Items, jedes hat:]
    ├── location_id: "1f8f71c2-e021-40ef-9032-d8cb13531f8d"  ← ERHALTEN!
    ├── main: {temp: 14, feels_like: 12.72, ...}
    ├── weather: [{main: "Clouds", description: "Bedeckt", icon: "04d"}]
    ├── wind: {speed: 1.79, deg: 262}
    ├── clouds: {all: 100}
    ├── pop: 0.2
    ├── rain: {3h: 0.5}  (optional)
    └── dt_txt: "2026-05-13 18:00:00"

        ↓ SET: "Forecast-Daten transformieren"

[16 flache Felder:]
    ├── location_id: "1f8f71c2-..."
    ├── forecast_time: "2026-05-13 18:00:00"
    ├── temperature: 14
    ├── feels_like: 12.72
    ├── temp_min: 13.5
    ├── temp_max: 14.5
    ├── humidity: 48
    ├── pressure: 1005
    ├── wind_speed: 1.79
    ├── wind_deg: 262
    ├── weather_main: "Clouds"
    ├── weather_description: "Bedeckt"
    ├── weather_icon: "04d"
    ├── clouds: 100
    ├── pop: 0.2
    └── rain_3h: 0.5

        ↓ Supabase Insert → weather_forecast Tabelle ✅
```
