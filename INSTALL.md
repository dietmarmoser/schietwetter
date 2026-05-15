# 🛠️ Schietwetter – Installationsanleitung (Windows)

## Voraussetzungen

- **Node.js** (Version 18 oder 20): [Download](https://nodejs.org/)
- **npm** wird mit Node.js mitinstalliert
- **Git** (optional): [Download](https://git-scm.com/)

## Schritt-für-Schritt Installation

### 1. Repository klonen oder entpacken

```powershell
# Mit Git:
git clone <repository-url>
cd schietwetter

# Oder: ZIP entpacken und in den Ordner navigieren
cd C:\Pfad\zum\schietwetter
```

### 2. Dependencies installieren

```powershell
npm install
```

> **Hinweis:** Die `.npmrc` Datei im Projekt enthält bereits `legacy-peer-deps=true`,
> sodass eventuelle Peer-Dependency-Warnungen automatisch ignoriert werden.

Falls trotzdem Fehler auftreten:

```powershell
# node_modules und Lock-Datei löschen und neu installieren
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### 3. Entwicklungsserver starten

```powershell
npm start
```

Die App ist dann unter **http://localhost:4200** erreichbar.

### 4. Produktions-Build erstellen

```powershell
npm run build
```

Die fertigen Dateien liegen anschließend in `dist/schietwetter/`.

## Umgebungsvariablen

Die API-Keys befinden sich in:
- `src/environments/environment.ts` (Entwicklung)
- `src/environments/environment.prod.ts` (Produktion)

Passe dort folgende Werte an:
- `supabaseUrl` – Deine Supabase-Projekt-URL
- `supabaseKey` – Dein Supabase Anon-Key
- `openWeatherMapApiKey` – Dein OpenWeatherMap API-Key

## Häufige Probleme

### `npm install` schlägt fehl

```powershell
# Cache leeren und neu versuchen
npm cache clean --force
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Port 4200 ist bereits belegt

```powershell
npm start -- --port 4300
```

### PowerShell Execution Policy

Falls Skripte blockiert werden:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
