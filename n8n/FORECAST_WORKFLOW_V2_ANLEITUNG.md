# Schietwetter – Forecast Workflow v2 Anleitung

## Das Problem (warum v1 nicht funktionierte)

Der ursprüngliche Workflow hatte folgende Struktur:

```
Loop über Orte → API → Delete → Split Out → Transform → Insert
```

**Das Kernproblem:** Nach dem **Split Out** Node (der die 40 Forecast-Einträge aus dem `list`-Array auftrennt) war die `location_id` aus dem Loop-Kontext **nicht mehr verfügbar**.

Alle bisherigen Versuche sind gescheitert:
- ❌ `$('Loop über Orte').item.json.id` → funktioniert nicht nach Split Out
- ❌ JMESPath Mode → `Cannot read properties of undefined (reading 'execute')`
- ❌ `Include: All Other Fields` im Split Out → bringt nur Felder auf gleicher Ebene, nicht den Loop-Kontext
- ❌ Verschiedene Expression-Syntaxen → `location_id` bleibt `null`

---

## Die Lösung (v2 Struktur)

### Der Trick: Location ID VOR dem Split Out injizieren!

```
1. Schedule Trigger (alle 3h)
   ↓
2. Supabase: Get All Locations
   ↓
3. Loop über Orte (Split in Batches)
   ↓
4. HTTP: OpenWeatherMap Forecast API
   ↓
5. Supabase: Alte Forecasts löschen
   ↓
6. ⭐ SET NODE: "Location ID hinzufügen" ← NEU!
   - Nimmt location_id aus Loop-Kontext (funktioniert hier noch!)
   - Behält das list-Array bei
   ↓
7. Split Out: list auftrennen
   - include: "allOtherFields" → location_id bleibt erhalten!
   ↓
8. SET NODE: Alle 16 Forecast-Felder mappen
   - location_id jetzt einfach: {{ $json.location_id }}
   ↓
9. Supabase: Insert weather_forecast
   ↓
   (zurück zu Loop für nächsten Ort)
```

### Warum das funktioniert

1. **Schritt 6** ("Location ID hinzufügen") wird ausgeführt **bevor** der Split Out stattfindet. Zu diesem Zeitpunkt ist der Loop-Kontext (`$('Loop über Orte').item.json.id`) noch verfügbar.

2. Dieser SET Node erstellt ein neues Objekt mit zwei Feldern:
   ```json
   {
     "location_id": "abc-123-def",  ← aus Loop-Kontext
     "list": [... 40 Einträge ...]   ← aus API-Response
   }
   ```

3. **Schritt 7** (Split Out) teilt das `list`-Array auf. Mit `include: "allOtherFields"` wird die `location_id` in **jedes** der 40 aufgeteilten Items kopiert:
   ```json
   // Item 1:
   { "location_id": "abc-123-def", "dt_txt": "2026-05-13 18:00:00", "main": {...}, ... }
   // Item 2:
   { "location_id": "abc-123-def", "dt_txt": "2026-05-13 21:00:00", "main": {...}, ... }
   // ... 38 weitere Items
   ```

4. **Schritt 8** (Transform) kann jetzt einfach `{{ $json.location_id }}` verwenden – kein Zugriff auf den Loop-Kontext mehr nötig!

---

## Schritt-für-Schritt Import-Anleitung

### 1. Alten Workflow deaktivieren/löschen

Falls du den alten Forecast-Workflow noch hast:
- Öffne ihn in n8n
- Klicke auf den Toggle oben rechts → **Deaktivieren**
- Oder lösche ihn komplett

### 2. Neuen Workflow importieren

1. Öffne n8n in deinem Browser
2. Klicke links auf **Workflows**
3. Klicke rechts oben auf **"Add Workflow"** oder **"+"**
4. Klicke auf die **drei Punkte (⋮)** oben rechts → **"Import from File..."**
5. Wähle die Datei: `n8n/schietwetter-forecast-workflow-v2.json`
6. Der Workflow wird mit allen 9 Nodes importiert

### 3. Supabase Credentials konfigurieren

Der Workflow verwendet Placeholder-Credentials. Du musst deine echten Supabase-Zugangsdaten eintragen:

**Betroffene Nodes** (3 Stück):
- "Orte aus Supabase laden"
- "Alte Forecasts löschen"
- "Forecast in Supabase speichern"

**Für jeden Node:**
1. Doppelklicke auf den Node
2. Klicke auf **"Credential"** → Wähle deinen bestehenden **"Supabase account"**
3. Falls noch nicht vorhanden, erstelle einen neuen:
   - **Host**: `https://zfwejtnlqdlgofmzzunc.supabase.co` (⚠️ MIT `https://opengraph.githubassets.com/5eee47792058c7d8ce93048ceeaeb4e8c6a9409367243aad8bc112b327146779/orgs/supabase/discussions/39117
   - **Service Role Secret**: Dein Service Role Key aus Supabase → Settings → API Keys → Legacy → service_role secret
4. Klicke auf **Save**

> ⚠️ **Wichtig:** Der Host muss mit `https://i.ytimg.com/vi/ScIO_8LBR0I/maxresdefault.jpg` beginnen! Ohne das Protokoll schlägt die Verbindung fehl (siehe Screenshot "Couldn't connect with these settings").

### 4. Supabase Tabelle prüfen

Stelle sicher, dass die `weather_forecast` Tabelle existiert. Falls nicht, führe dieses SQL im Supabase SQL Editor aus:

```sql
-- Tabelle: weather_forecast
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

-- Indices
CREATE INDEX IF NOT EXISTS idx_forecast_location ON weather_forecast(location_id);
CREATE INDEX IF NOT EXISTS idx_forecast_time ON weather_forecast(forecast_time);
CREATE INDEX IF NOT EXISTS idx_forecast_location_time ON weather_forecast(location_id, forecast_time);

-- Row Level Security
ALTER TABLE weather_forecast ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read forecast" ON weather_forecast FOR SELECT USING (true);
CREATE POLICY "Allow public insert forecast" ON weather_forecast FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete forecast" ON weather_forecast FOR DELETE USING (true);
```

### 5. Workflow testen

1. Klicke auf **"Execute Workflow"** (roter Button links)
2. Beobachte den Durchlauf:
   - **Orte aus Supabase laden**: Sollte X Items zeigen (Anzahl deiner Orte)
   - **Loop über Orte**: Verarbeitet einen Ort nach dem anderen
   - **OpenWeatherMap Forecast API**: Sollte 1 Item mit einem `list`-Array (40 Einträge) zeigen
   - **Alte Forecasts löschen**: Löscht bestehende Einträge
   - **⭐ Location ID hinzufügen**: Sollte 1 Item zeigen mit `location_id` + `list`-Array
   - **Forecast-Einträge aufteilen**: Sollte **40 Items** zeigen, JEDES mit `location_id`!
   - **Forecast-Daten transformieren**: Sollte **40 Items** zeigen mit allen 16 Feldern
   - **Forecast in Supabase speichern**: Sollte **40 Items** erfolgreich einfügen

3. Prüfe in Supabase → Table Editor → `weather_forecast`:
   - Neue Einträge sollten sichtbar sein
   - `location_id` darf **NICHT** `null` sein!

### 6. Workflow aktivieren

Wenn der Test erfolgreich war:
1. Klicke oben rechts auf den **Toggle** → Aktivieren
2. Der Workflow läuft jetzt automatisch alle 3 Stunden

---

## Node-Übersicht (v2)

| # | Node | Typ | Funktion |
|---|------|-----|----------|
| 1 | Forecast Trigger (alle 3h) | Schedule Trigger | Startet alle 3 Stunden |
| 2 | Orte aus Supabase laden | Supabase | Holt alle Locations |
| 3 | Loop über Orte | Split in Batches | Iteriert über jeden Ort |
| 4 | OpenWeatherMap Forecast API | HTTP Request | Holt 5-Tage-Vorhersage (40 × 3h) |
| 5 | Alte Forecasts löschen | Supabase | Löscht bestehende Einträge für den Ort |
| 6 | **Location ID hinzufügen** ⭐ | **Set** | **Injiziert location_id VOR Split Out** |
| 7 | Forecast-Einträge aufteilen | Split Out | Teilt list-Array in 40 Einzel-Items |
| 8 | Forecast-Daten transformieren | Set | Mappt alle 16 Felder fürs DB-Schema |
| 9 | Forecast in Supabase speichern | Supabase | Fügt Daten in weather_forecast ein |

---

## Troubleshooting

### "Cannot read properties of undefined (reading 'execute')"
→ Der JMESPath-Modus ist fehlerhaft. V2 verwendet **ausschließlich Manual Mapping**. Stelle sicher, dass du die v2-Datei importiert hast.

### "null value in column location_id violates not-null constraint"
→ Die location_id wurde nicht korrekt injiziert. Prüfe:
1. Ist der Node "Location ID hinzufügen" vorhanden und korrekt verbunden?
2. Klicke auf "Location ID hinzufügen" → Execute Step → Prüfe ob `location_id` im Output steht
3. Klicke auf "Forecast-Einträge aufteilen" → Prüfe ob jedes Item `location_id` hat

### "Couldn't connect with these settings" (Supabase)
→ Der Host muss `https://` enthalten:
- ❌ `zfwejtnlqdlgofmzzunc.supabase.co`
- ✅ `https://zfwejtnlqdlgofmzzunc.supabase.co`

### Keine Daten in der Tabelle
→ Prüfe:
1. Gibt es Orte in der `locations` Tabelle?
2. Ist der OpenWeatherMap API Key gültig? (Test: öffne die API-URL im Browser)
3. Existiert die `weather_forecast` Tabelle? (siehe SQL oben)
4. Sind die RLS Policies aktiviert? (INSERT muss erlaubt sein)

### Workflow läuft, aber nur für einen Ort
→ Prüfe die Verbindung vom letzten Node ("Forecast in Supabase speichern") zurück zum "Loop über Orte" Node. Diese Verbindung ist essenziell für die Iteration.

---

## Vergleich: v1 (alt) vs v2 (neu)

| Aspekt | v1 (fehlerhaft) | v2 (funktioniert) |
|--------|-----------------|-------------------|
| Nodes | 8 | 9 (+ "Location ID hinzufügen") |
| location_id Quelle | `$('Loop über Orte').item.json.id` nach Split Out | `$json.location_id` (vorher injiziert) |
| Split Out include | Keine Other Fields | `allOtherFields` |
| Problem | location_id = null nach Split Out | ✅ location_id in jedem Item |
| JMESPath | Teilweise verwendet | ❌ Komplett entfernt |

---

## Datenfluss-Visualisierung

```
Loop-Item: { id: "abc", name: "Berlin", latitude: 52.52, longitude: 13.41 }
                    ↓
API Response: { list: [item1, item2, ... item40], city: {...} }
                    ↓
"Location ID hinzufügen" Output:
  { location_id: "abc", list: [item1, item2, ... item40] }
                    ↓
"Split Out" Output (40 Items):
  Item 1: { location_id: "abc", dt_txt: "...", main: {...}, weather: [...], ... }
  Item 2: { location_id: "abc", dt_txt: "...", main: {...}, weather: [...], ... }
  ...
  Item 40: { location_id: "abc", dt_txt: "...", main: {...}, weather: [...], ... }
                    ↓
"Transform" Output (40 Items):
  Item 1: { location_id: "abc", forecast_time: "...", temperature: 14.5, ... }
  ...
                    ↓
Supabase INSERT → ✅ Alle 40 Items mit gültiger location_id!
```
