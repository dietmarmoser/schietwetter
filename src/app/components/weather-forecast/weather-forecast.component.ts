import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { SupabaseService } from '../../services/supabase.service';
import { WeatherService } from '../../services/weather.service';
import { WeatherForecast, ForecastDay } from '../../models/weather.model';

@Component({
  selector: 'app-weather-forecast',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatProgressSpinnerModule, MatTooltipModule, MatExpansionModule
  ],
  template: `
    <div class="forecast-container">
      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Vorhersage wird geladen...</p>
      </div>

      <div *ngIf="!loading && forecastDays.length === 0" class="no-forecast">
        <mat-icon>cloud_off</mat-icon>
        <p>Keine Vorhersagedaten verfügbar</p>
        <small>Die Daten werden über den n8n-Workflow aktualisiert.</small>
      </div>

      <div *ngIf="!loading && forecastDays.length > 0" class="forecast-grid">
        <mat-card *ngFor="let day of forecastDays; let i = index"
                  class="forecast-day-card"
                  [class.today]="i === 0">
          <div class="day-header">
            <div class="day-name">{{ day.dayName }}</div>
            <div class="day-date">{{ day.date }}</div>
          </div>

          <div class="day-main">
            <img [src]="getIconUrl(day.weather_icon)"
                 [alt]="day.weather_description"
                 class="day-icon">
            <div class="temp-range">
              <span class="temp-max" [style.color]="getTempColor(day.temp_max)">
                {{ day.temp_max | number:'1.0-0' }}°
              </span>
              <span class="temp-separator">/</span>
              <span class="temp-min" [style.color]="getTempColor(day.temp_min)">
                {{ day.temp_min | number:'1.0-0' }}°
              </span>
            </div>
          </div>

          <div class="day-description">{{ day.weather_description }}</div>

          <div class="day-details">
            <div class="detail-chip" matTooltip="Niederschlagswahrscheinlichkeit">
              <mat-icon>water_drop</mat-icon>
              <span>{{ day.pop_max * 100 | number:'1.0-0' }}%</span>
            </div>
            <div class="detail-chip" matTooltip="Luftfeuchtigkeit">
              <mat-icon>opacity</mat-icon>
              <span>{{ day.humidity_avg }}%</span>
            </div>
            <div class="detail-chip" matTooltip="Wind">
              <mat-icon>air</mat-icon>
              <span>{{ day.wind_speed_avg | number:'1.1-1' }} m/s</span>
            </div>
          </div>

          <!-- 3-Stunden-Detail (ausklappbar) -->
          <mat-expansion-panel class="hourly-panel">
            <mat-expansion-panel-header>
              <mat-panel-title>
                <mat-icon>schedule</mat-icon>
                3-Stunden-Details
              </mat-panel-title>
            </mat-expansion-panel-header>
            <div class="hourly-grid">
              <div *ngFor="let entry of day.entries" class="hourly-entry">
                <div class="hourly-time">
                  {{ entry.forecast_time | date:'HH:mm' }}
                </div>
                <img [src]="getIconUrl(entry.weather_icon)"
                     [alt]="entry.weather_description"
                     class="hourly-icon">
                <div class="hourly-temp" [style.color]="getTempColor(entry.temperature)">
                  {{ entry.temperature | number:'1.0-0' }}°
                </div>
                <div class="hourly-pop" *ngIf="entry.pop > 0">
                  <mat-icon>water_drop</mat-icon>
                  {{ entry.pop * 100 | number:'1.0-0' }}%
                </div>
                <div class="hourly-desc">{{ entry.weather_description }}</div>
              </div>
            </div>
          </mat-expansion-panel>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .forecast-container {
      padding: 16px 0;
    }
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      color: #666;
    }
    .no-forecast {
      text-align: center;
      padding: 40px;
      color: #999;
    }
    .no-forecast mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ccc;
    }
    .forecast-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
    }
    .forecast-day-card {
      border-radius: 12px !important;
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .forecast-day-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.12) !important;
    }
    .forecast-day-card.today {
      border-left: 4px solid #3f51b5;
    }
    .day-header {
      padding: 16px 16px 8px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .day-name {
      font-size: 1.1rem;
      font-weight: 500;
      color: #333;
    }
    .day-date {
      font-size: 0.85rem;
      color: #999;
    }
    .day-main {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 8px 16px;
    }
    .day-icon {
      width: 64px;
      height: 64px;
    }
    .temp-range {
      display: flex;
      align-items: baseline;
      gap: 4px;
    }
    .temp-max {
      font-size: 2rem;
      font-weight: 500;
    }
    .temp-separator {
      font-size: 1.2rem;
      color: #ccc;
    }
    .temp-min {
      font-size: 1.4rem;
      font-weight: 300;
    }
    .day-description {
      text-align: center;
      text-transform: capitalize;
      color: #666;
      padding: 0 16px 8px;
      font-size: 0.9rem;
    }
    .day-details {
      display: flex;
      justify-content: center;
      gap: 12px;
      padding: 8px 16px 16px;
      flex-wrap: wrap;
    }
    .detail-chip {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.8rem;
      color: #777;
      background: #f5f5f5;
      padding: 4px 8px;
      border-radius: 16px;
    }
    .detail-chip mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #3f51b5;
    }
    .hourly-panel {
      margin: 0 !important;
      box-shadow: none !important;
      border-top: 1px solid #eee;
    }
    .hourly-panel mat-panel-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      color: #666;
    }
    .hourly-panel mat-panel-title mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .hourly-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      padding: 8px 0;
    }
    .hourly-entry {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      min-width: 60px;
      padding: 8px;
      background: #fafafa;
      border-radius: 8px;
    }
    .hourly-time {
      font-size: 0.8rem;
      font-weight: 500;
      color: #555;
    }
    .hourly-icon {
      width: 36px;
      height: 36px;
    }
    .hourly-temp {
      font-size: 1rem;
      font-weight: 500;
    }
    .hourly-pop {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 0.7rem;
      color: #2196f3;
    }
    .hourly-pop mat-icon {
      font-size: 12px;
      width: 12px;
      height: 12px;
    }
    .hourly-desc {
      font-size: 0.65rem;
      color: #999;
      text-transform: capitalize;
      text-align: center;
    }
    @media (max-width: 600px) {
      .forecast-grid {
        grid-template-columns: 1fr;
      }
      .day-main {
        gap: 8px;
      }
      .temp-max {
        font-size: 1.6rem;
      }
      .temp-min {
        font-size: 1.2rem;
      }
    }
  `]
})
export class WeatherForecastComponent implements OnChanges {
  @Input() locationId: string = '';

  forecastDays: ForecastDay[] = [];
  loading = false;

  constructor(
    private supabaseService: SupabaseService,
    private weatherService: WeatherService
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['locationId'] && this.locationId) {
      this.loadForecast();
    }
  }

  async loadForecast() {
    this.loading = true;
    try {
      const forecasts = await this.supabaseService.getForecastByLocation(this.locationId);
      this.forecastDays = this.supabaseService.groupForecastByDay(forecasts);
    } catch (err) {
      console.error('Fehler beim Laden der Vorhersage:', err);
      this.forecastDays = [];
    } finally {
      this.loading = false;
    }
  }

  getIconUrl(icon: string): string {
    return this.weatherService.getIconUrl(icon);
  }

  /**
   * Farbkodierung: blau für kalt, rot für warm
   */
  getTempColor(temp: number): string {
    if (temp <= -10) return '#1565c0';
    if (temp <= 0) return '#1e88e5';
    if (temp <= 5) return '#42a5f5';
    if (temp <= 10) return '#66bb6a';
    if (temp <= 15) return '#8bc34a';
    if (temp <= 20) return '#cddc39';
    if (temp <= 25) return '#ff9800';
    if (temp <= 30) return '#f44336';
    return '#b71c1c';
  }
}
