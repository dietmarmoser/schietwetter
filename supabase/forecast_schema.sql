-- ============================================
-- Schietwetter - Forecast Database Schema
-- 5-Tage-Wettervorhersage (3-Stunden-Schritte)
-- ============================================

-- Tabelle: weather_forecast
CREATE TABLE IF NOT EXISTS weather_forecast (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  forecast_time TIMESTAMPTZ NOT NULL,
  temperature NUMERIC,
  feels_like NUMERIC,
  temp_min NUMERIC,
  temp_max NUMERIC,
  humidity NUMERIC,
  pressure NUMERIC,
  wind_speed NUMERIC,
  wind_deg NUMERIC,
  weather_main TEXT,
  weather_description TEXT,
  weather_icon TEXT,
  clouds NUMERIC,
  pop NUMERIC,
  rain_3h NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indizes für Performance
CREATE INDEX IF NOT EXISTS idx_weather_forecast_location_id ON weather_forecast(location_id);
CREATE INDEX IF NOT EXISTS idx_weather_forecast_time ON weather_forecast(forecast_time);
CREATE INDEX IF NOT EXISTS idx_weather_forecast_location_time ON weather_forecast(location_id, forecast_time);

-- Row Level Security aktivieren
ALTER TABLE weather_forecast ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read weather_forecast" ON weather_forecast FOR SELECT USING (true);
CREATE POLICY "Allow public insert weather_forecast" ON weather_forecast FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete weather_forecast" ON weather_forecast FOR DELETE USING (true);
