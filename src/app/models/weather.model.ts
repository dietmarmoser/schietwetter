export interface WeatherData {
  id: string;
  location_id: string;
  temperature: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_deg: number;
  weather_main: string;
  weather_description: string;
  weather_icon: string;
  recorded_at: string;
  created_at: string;
}

export interface WeatherWithLocation extends WeatherData {
  location_name?: string;
  location_country?: string;
}

<<<<<<< HEAD
export interface WeatherForecast {
  id: string;
  location_id: string;
  forecast_time: string;
  temperature: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_deg: number;
  weather_main: string;
  weather_description: string;
  weather_icon: string;
  clouds: number;
  pop: number;
  rain_3h: number | null;
  created_at: string;
}

export interface ForecastDay {
  date: string;
  dayName: string;
  temp_min: number;
  temp_max: number;
  weather_main: string;
  weather_description: string;
  weather_icon: string;
  humidity_avg: number;
  pop_max: number;
  wind_speed_avg: number;
  entries: WeatherForecast[];
}

=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
export interface GeocodingResult {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
