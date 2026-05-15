import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Location, LocationCreate } from '../models/location.model';
<<<<<<< HEAD
import { WeatherData, WeatherForecast, ForecastDay } from '../models/weather.model';
=======
import { WeatherData } from '../models/weather.model';
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  // ===== LOCATIONS =====

  async getLocations(): Promise<Location[]> {
    const { data, error } = await this.supabase
      .from('locations')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async addLocation(location: LocationCreate): Promise<Location> {
    const { data, error } = await this.supabase
      .from('locations')
      .insert(location)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async deleteLocation(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('locations')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }

  // ===== WEATHER DATA =====

  async getLatestWeatherForLocation(locationId: string): Promise<WeatherData | null> {
    const { data, error } = await this.supabase
      .from('weather_data')
      .select('*')
      .eq('location_id', locationId)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  }

  async getLatestWeatherForAllLocations(): Promise<Map<string, WeatherData>> {
    const locations = await this.getLocations();
    const weatherMap = new Map<string, WeatherData>();
    for (const loc of locations) {
      const weather = await this.getLatestWeatherForLocation(loc.id);
      if (weather) {
        weatherMap.set(loc.id, weather);
      }
    }
    return weatherMap;
  }

  async getWeatherHistory(locationId: string, hours: number = 24): Promise<WeatherData[]> {
    const since = new Date();
    since.setHours(since.getHours() - hours);

    const { data, error } = await this.supabase
      .from('weather_data')
      .select('*')
      .eq('location_id', locationId)
      .gte('recorded_at', since.toISOString())
      .order('recorded_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async getWeatherHistoryDays(locationId: string, days: number = 7): Promise<WeatherData[]> {
    return this.getWeatherHistory(locationId, days * 24);
  }
<<<<<<< HEAD

  // ===== WEATHER FORECAST =====

  async getForecastByLocation(locationId: string): Promise<WeatherForecast[]> {
    const now = new Date().toISOString();
    const { data, error } = await this.supabase
      .from('weather_forecast')
      .select('*')
      .eq('location_id', locationId)
      .gte('forecast_time', now)
      .order('forecast_time', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async getLatestForecast(locationId: string): Promise<WeatherForecast | null> {
    const now = new Date().toISOString();
    const { data, error } = await this.supabase
      .from('weather_forecast')
      .select('*')
      .eq('location_id', locationId)
      .gte('forecast_time', now)
      .order('forecast_time', { ascending: true })
      .limit(1)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  }

  /**
   * Forecast-Daten nach Datum gruppieren (für 5-Tage-Ansicht)
   */
  groupForecastByDay(forecasts: WeatherForecast[]): ForecastDay[] {
    const dayMap = new Map<string, WeatherForecast[]>();

    for (const f of forecasts) {
      const dateKey = new Date(f.forecast_time).toLocaleDateString('de-DE', {
        year: 'numeric', month: '2-digit', day: '2-digit'
      });
      if (!dayMap.has(dateKey)) {
        dayMap.set(dateKey, []);
      }
      dayMap.get(dateKey)!.push(f);
    }

    const days: ForecastDay[] = [];
    const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

    for (const [dateStr, entries] of dayMap) {
      const firstEntry = entries[0];
      const dateObj = new Date(firstEntry.forecast_time);

      days.push({
        date: dateStr,
        dayName: dayNames[dateObj.getDay()],
        temp_min: Math.min(...entries.map(e => e.temp_min)),
        temp_max: Math.max(...entries.map(e => e.temp_max)),
        weather_main: this.getMostFrequent(entries.map(e => e.weather_main)),
        weather_description: this.getMostFrequent(entries.map(e => e.weather_description)),
        weather_icon: this.getDaytimeIcon(entries),
        humidity_avg: Math.round(entries.reduce((sum, e) => sum + e.humidity, 0) / entries.length),
        pop_max: Math.max(...entries.map(e => e.pop)),
        wind_speed_avg: Math.round(entries.reduce((sum, e) => sum + e.wind_speed, 0) / entries.length * 10) / 10,
        entries
      });
    }

    return days;
  }

  private getMostFrequent(arr: string[]): string {
    const freq = new Map<string, number>();
    for (const item of arr) {
      freq.set(item, (freq.get(item) || 0) + 1);
    }
    let maxCount = 0;
    let result = arr[0];
    for (const [item, count] of freq) {
      if (count > maxCount) {
        maxCount = count;
        result = item;
      }
    }
    return result;
  }

  private getDaytimeIcon(entries: WeatherForecast[]): string {
    // Bevorzuge ein Tages-Icon (endet mit 'd') um 12:00-15:00
    const daytimeEntries = entries.filter(e => {
      const hour = new Date(e.forecast_time).getHours();
      return hour >= 12 && hour <= 15;
    });
    if (daytimeEntries.length > 0) {
      return daytimeEntries[0].weather_icon;
    }
    // Fallback: erstes Icon mit 'd' Suffix
    const dayIcon = entries.find(e => e.weather_icon.endsWith('d'));
    return dayIcon ? dayIcon.weather_icon : entries[0].weather_icon;
  }
=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
}
