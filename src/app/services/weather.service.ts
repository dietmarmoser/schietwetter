import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { GeocodingResult } from '../models/weather.model';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly geocodingUrl = 'https://api.openweathermap.org/geo/1.0/direct';
<<<<<<< HEAD
  private readonly iconBaseUrl = 'https://openweathermap.org/img/wn/';
=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  private readonly apiKey = environment.openWeatherMapApiKey;

  constructor(private http: HttpClient) {}

  /**
   * Geocoding: Ortsname -> Koordinaten
   */
  searchLocation(query: string): Observable<GeocodingResult[]> {
    const url = `${this.geocodingUrl}?q=${encodeURIComponent(query)}&limit=5&appid=${this.apiKey}`;
    return this.http.get<GeocodingResult[]>(url);
  }

  /**
   * Wetter-Icon URL generieren
   */
  getIconUrl(iconCode: string): string {
<<<<<<< HEAD
    return this.iconBaseUrl + iconCode + '@2x.png';
  }

=======
    return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
  }
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  /**
   * Windrichtung in Text umwandeln
   */
  getWindDirection(deg: number): string {
    const directions = ['N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO',
                        'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  }

  /**
   * Temperatur formatieren
   */
  formatTemperature(temp: number): string {
<<<<<<< HEAD
    return Math.round(temp) + '°C';
=======
    return `${Math.round(temp)}°C`;
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  }
}
