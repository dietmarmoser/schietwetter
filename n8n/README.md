# n8n Workflows für Schietwetter

## Übersicht

Dieses Projekt verwendet 2 n8n Workflows zur automatischen Datenerfassung:

### 1. Aktuelles Wetter (stündlich)
**Datei:** `schietwetter-aktuell-workflow.json`
- **Frequenz:** Jede Stunde
- **Daten:** Aktuelle Temperatur, Luftfeuchtigkeit, Wind, etc.
- **Tabelle:** `weather_data`

### 2. 5-Tage-Vorhersage (alle 3h)
**Datei:** `schietwetter-forecast-workflow.json`
- **Frequenz:** Alle 3 Stunden
- **Daten:** 40 Forecast-Datenpunkte (5 Tage × 8 pro Tag)
- **Tabelle:** `weather_forecast`

---

## Import in n8n

### Voraussetzungen

1. **n8n installiert und läuft**
2. **Supabase Credentials konfiguriert** in n8n:
   - URL: `https://zfwejtnlqdlgofmzzunc.supabase.co`
   - Service Role Key: (aus Supabase Dashboard)

### Schritt-für-Schritt Import

1. **Öffne n8n** im Browser
2. **Klicke auf "+"** (Neuer Workflow)
3. **Klicke auf die 3 Punkte** (⋮) oben rechts
4. **"Import from File"** wählen
5. **Wähle die JSON-Datei** aus dem `n8n/` Ordner
6. **Credentials setzen:**
   - Für JEDEN Supabase-Node
   - Wähle deine Supabase-Credentials aus
7. **Workflow speichern**
8. **"Execute Workflow"** zum Testen
9. **Aktivieren** (Toggle oben rechts)

### Wichtige Hinweise

⚠️ **Credentials sind NICHT in den JSON-Dateien enthalten!**
- Du musst die Supabase-Credentials in jedem Node manuell auswählen
- Das ist aus Sicherheitsgründen so (API-Keys gehören nicht ins Git!)

⚠️ **Workflow 2 (Forecast): Delete-Node am Ende**
- Der "Alte Forecasts löschen" Node steht am ENDE
- NICHT zwischen Trigger und Orte laden!
- Sonst gibt es 320 Items statt 6!

⚠️ **Aggregate Node im Forecast-Workflow**
- Falls der Delete-Node am Anfang bleibt
- Muss ein Aggregate-Node nach Delete eingefügt werden
- Konfiguration: "All Items Into One"

---

## Troubleshooting

### Problem: "Nothing to geocode"
**Lösung:** Prüfe, ob der Node "Orte aus Supabase laden" die Tabelle `locations` verwendet (nicht `weather_data` oder `weather_forecast`)

### Problem: "location_id is null"
**Lösung:** Im Transform-Node muss `location_id` korrekt gemappt sein:
- Aktuell-Workflow: `={{ $node["Loop über Orte"].json.id }}`
- Forecast-Workflow: `={{ $json.location_id }}` (nach Location ID hinzufügen)

### Problem: Workflow läuft endlos
**Lösung:** Prüfe die Workflow-Struktur - "Delete" sollte am ENDE stehen, nicht am Anfang

---

## Datenbank-Schema

Die benötigten Tabellen sind im `supabase/` Ordner dokumentiert:
- `schema.sql` - Basis-Schema
- `forecast_schema.sql` - Forecast-Tabelle

---

**Viel Erfolg! 🚀**