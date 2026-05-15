import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SupabaseService } from '../../services/supabase.service';
import { WeatherService } from '../../services/weather.service';
import { Location } from '../../models/location.model';
import { WeatherData } from '../../models/weather.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatProgressSpinnerModule, MatTooltipModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h2><mat-icon>dashboard</mat-icon> Wetter-Dashboard</h2>
        <button mat-icon-button (click)="refresh()" matTooltip="Aktualisieren">
          <mat-icon>refresh</mat-icon>
        </button>
      </div>

      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Wetterdaten werden geladen...</p>
      </div>

      <div *ngIf="!loading && locations.length === 0" class="empty-state">
        <mat-icon class="empty-icon">cloud_off</mat-icon>
        <h3>Keine Orte vorhanden</h3>
        <p>Füge zuerst Orte in der Orte-Verwaltung hinzu.</p>
        <button mat-raised-button color="primary" (click)="goToLocations()">
          <mat-icon>add_location</mat-icon> Orte verwalten
        </button>
      </div>

      <div *ngIf="!loading" class="weather-grid">
        <mat-card *ngFor="let loc of locations"
                  class="weather-card"
                  [class.no-data]="!weatherMap.get(loc.id)"
                  (click)="openDetail(loc)">
          <div class="card-content">
            <div class="card-header-row">
              <div class="location-info">
                <h3 class="location-name">{{ loc.name }}</h3>
                <span class="country-badge">{{ loc.country }}</span>
              </div>
              <img *ngIf="weatherMap.get(loc.id)?.weather_icon"
                   [src]="getIconUrl(weatherMap.get(loc.id)!.weather_icon)"
                   [alt]="weatherMap.get(loc.id)?.weather_description"
                   class="weather-icon">
              <mat-icon *ngIf="!weatherMap.get(loc.id)" class="no-data-icon">cloud_off</mat-icon>
            </div>

            <div *ngIf="weatherMap.get(loc.id) as weather" class="weather-info">
              <div class="temperature">{{ weather.temperature | number:'1.0-0' }}°C</div>
              <div class="description">{{ weather.weather_description }}</div>
              <div class="details-row">
                <span class="detail-item" matTooltip="Gefühlt">
                  <mat-icon>thermostat</mat-icon>
                  {{ weather.feels_like | number:'1.0-0' }}°C
                </span>
                <span class="detail-item" matTooltip="Luftfeuchtigkeit">
                  <mat-icon>water_drop</mat-icon>
                  {{ weather.humidity }}%
                </span>
                <span class="detail-item" matTooltip="Wind">
                  <mat-icon>air</mat-icon>
                  {{ weather.wind_speed | number:'1.1-1' }} m/s
                </span>
              </div>
              <div class="recorded-at">
                Aktualisiert: {{ weather.recorded_at | date:'dd.MM.yy HH:mm' }}
              </div>
            </div>

            <div *ngIf="!weatherMap.get(loc.id)" class="no-data-info">
              <p>Noch keine Wetterdaten</p>
              <small>Warte auf nächste n8n-Aktualisierung</small>
            </div>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 24px auto;
      padding: 0 16px;
    }
    .dashboard-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .dashboard-header h2 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
    }
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px;
      color: #666;
    }
    .empty-state {
      text-align: center;
      padding: 60px 16px;
      color: #999;
    }
    .empty-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: #ccc;
    }
    .weather-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .weather-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      border-radius: 12px !important;
    }
    .weather-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
    }
    .weather-card.no-data {
      opacity: 0.7;
    }
    .card-content {
      padding: 20px;
    }
    .card-header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .location-name {
      margin: 0;
      font-size: 1.3rem;
    }
    .country-badge {
      display: inline-block;
      background: #3f51b5;
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      margin-top: 4px;
    }
    .weather-icon {
      width: 64px;
      height: 64px;
    }
    .no-data-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ccc;
    }
    .temperature {
      font-size: 2.8rem;
      font-weight: 300;
      margin: 8px 0 4px;
      color: #333;
    }
    .description {
      font-size: 1rem;
      color: #666;
      text-transform: capitalize;
      margin-bottom: 12px;
    }
    .details-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }
    .detail-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.85rem;
      color: #777;
    }
    .detail-item mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .recorded-at {
      margin-top: 12px;
      font-size: 0.75rem;
      color: #aaa;
    }
    .no-data-info {
      text-align: center;
      padding: 16px 0;
      color: #999;
    }
    .no-data-info p {
      margin: 0;
    }
    @media (max-width: 600px) {
      .weather-grid {
        grid-template-columns: 1fr;
      }
      .dashboard-container {
        padding: 0 8px;
        margin: 12px auto;
      }
      .temperature {
        font-size: 2.2rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  locations: Location[] = [];
  weatherMap = new Map<string, WeatherData>();
  loading = true;

  constructor(
    private supabaseService: SupabaseService,
    private weatherService: WeatherService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    this.loading = true;
    try {
      this.locations = await this.supabaseService.getLocations();
      this.weatherMap = await this.supabaseService.getLatestWeatherForAllLocations();
    } catch (err) {
      console.error('Fehler beim Laden der Daten:', err);
    } finally {
      this.loading = false;
    }
  }

  refresh() {
    this.loadData();
  }

  getIconUrl(icon: string): string {
    return this.weatherService.getIconUrl(icon);
  }

  openDetail(loc: Location) {
    this.router.navigate(['/detail', loc.id]);
  }

  goToLocations() {
    this.router.navigate(['/locations']);
  }
}
