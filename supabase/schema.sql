-- ============================================
-- Schietwetter - Supabase Database Schema
-- ============================================

-- Tabelle: locations
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'DE',
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabelle: weather_data
CREATE TABLE IF NOT EXISTS weather_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  temperature NUMERIC,
  feels_like NUMERIC,
  humidity NUMERIC,
  pressure NUMERIC,
  wind_speed NUMERIC,
  wind_deg NUMERIC,
  weather_main TEXT,
  weather_description TEXT,
  weather_icon TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indizes für Performance
CREATE INDEX IF NOT EXISTS idx_weather_data_location_id ON weather_data(location_id);
CREATE INDEX IF NOT EXISTS idx_weather_data_recorded_at ON weather_data(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_weather_data_location_recorded ON weather_data(location_id, recorded_at DESC);

-- Row Level Security aktivieren
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_data ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Lesen für alle (anon key)
CREATE POLICY "Allow public read locations" ON locations FOR SELECT USING (true);
CREATE POLICY "Allow public insert locations" ON locations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete locations" ON locations FOR DELETE USING (true);

CREATE POLICY "Allow public read weather_data" ON weather_data FOR SELECT USING (true);
CREATE POLICY "Allow public insert weather_data" ON weather_data FOR INSERT WITH CHECK (true);
