import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Chart, registerables } from 'chart.js';
import { SupabaseService } from '../../services/supabase.service';
import { WeatherService } from '../../services/weather.service';
<<<<<<< HEAD
import { WeatherForecastComponent } from '../weather-forecast/weather-forecast.component';
=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
import { Location } from '../../models/location.model';
import { WeatherData } from '../../models/weather.model';

// Chart.js global registrieren (einmalig, idempotent)
Chart.register(...registerables);

@Component({
  selector: 'app-weather-detail',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatTabsModule, MatTableModule, MatProgressSpinnerModule,
<<<<<<< HEAD
    MatChipsModule, MatTooltipModule, WeatherForecastComponent
=======
    MatChipsModule, MatTooltipModule
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  ],
  template: `
    <div class="detail-container">
      <button mat-button (click)="goBack()" class="back-btn">
        <mat-icon>arrow_back</mat-icon> Zurück zum Dashboard
      </button>

      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <div *ngIf="!loading && location">
        <!-- Aktuelles Wetter -->
        <mat-card class="current-weather-card">
          <div class="current-weather">
            <div class="current-left">
              <h2>{{ location.name }}, {{ location.country }}</h2>
              <div *ngIf="latestWeather" class="current-data">
                <div class="temp-big">{{ latestWeather.temperature | number:'1.0-0' }}°C</div>
                <div class="feels-like">Gefühlt: {{ latestWeather.feels_like | number:'1.0-0' }}°C</div>
                <div class="weather-desc">{{ latestWeather.weather_description }}</div>
              </div>
              <div *ngIf="!latestWeather" class="no-data-msg">
                <mat-icon>cloud_off</mat-icon>
                <p>Noch keine Wetterdaten verfügbar</p>
              </div>
            </div>
            <div *ngIf="latestWeather" class="current-right">
              <img [src]="getIconUrl(latestWeather.weather_icon)"
                   [alt]="latestWeather.weather_description"
                   class="big-icon">
              <div class="detail-grid">
                <div class="detail-cell">
                  <mat-icon>water_drop</mat-icon>
                  <span class="detail-value">{{ latestWeather.humidity }}%</span>
                  <span class="detail-label">Feuchtigkeit</span>
                </div>
                <div class="detail-cell">
                  <mat-icon>compress</mat-icon>
                  <span class="detail-value">{{ latestWeather.pressure }} hPa</span>
                  <span class="detail-label">Luftdruck</span>
                </div>
                <div class="detail-cell">
                  <mat-icon>air</mat-icon>
                  <span class="detail-value">{{ latestWeather.wind_speed | number:'1.1-1' }} m/s</span>
                  <span class="detail-label">Wind</span>
                </div>
                <div class="detail-cell">
                  <mat-icon>explore</mat-icon>
                  <span class="detail-value">{{ getWindDir(latestWeather.wind_deg) }}</span>
                  <span class="detail-label">Richtung</span>
                </div>
              </div>
              <div class="recorded">
                Letzte Aktualisierung: {{ latestWeather.recorded_at | date:'dd.MM.yyyy HH:mm' }} Uhr
              </div>
            </div>
          </div>
        </mat-card>

<<<<<<< HEAD
        <!-- Haupt-Tabs: Aktuell | Vorhersage | Verlauf -->
        <mat-card class="main-tabs-card">
          <mat-tab-group (selectedTabChange)="onMainTabChange($event)" [selectedIndex]="selectedMainTab">
            <mat-tab>
              <ng-template mat-tab-label>
                <mat-icon>thermostat</mat-icon>&nbsp;Aktuell
              </ng-template>
              <!-- Aktuelle Detail-Infos (erweitert) -->
              <div class="tab-content" *ngIf="latestWeather">
                <div class="current-extended-grid">
                  <div class="ext-cell">
                    <mat-icon>thermostat</mat-icon>
                    <div class="ext-label">Temperatur</div>
                    <div class="ext-value">{{ latestWeather.temperature | number:'1.1-1' }}°C</div>
                  </div>
                  <div class="ext-cell">
                    <mat-icon>device_thermostat</mat-icon>
                    <div class="ext-label">Gefühlt</div>
                    <div class="ext-value">{{ latestWeather.feels_like | number:'1.1-1' }}°C</div>
                  </div>
                  <div class="ext-cell">
                    <mat-icon>water_drop</mat-icon>
                    <div class="ext-label">Luftfeuchtigkeit</div>
                    <div class="ext-value">{{ latestWeather.humidity }}%</div>
                  </div>
                  <div class="ext-cell">
                    <mat-icon>compress</mat-icon>
                    <div class="ext-label">Luftdruck</div>
                    <div class="ext-value">{{ latestWeather.pressure }} hPa</div>
                  </div>
                  <div class="ext-cell">
                    <mat-icon>air</mat-icon>
                    <div class="ext-label">Wind</div>
                    <div class="ext-value">{{ latestWeather.wind_speed | number:'1.1-1' }} m/s {{ getWindDir(latestWeather.wind_deg) }}</div>
                  </div>
                  <div class="ext-cell">
                    <mat-icon>cloud</mat-icon>
                    <div class="ext-label">Wetter</div>
                    <div class="ext-value ext-capitalize">{{ latestWeather.weather_description }}</div>
                  </div>
                </div>
              </div>
              <div *ngIf="!latestWeather" class="no-history">
                <mat-icon>cloud_off</mat-icon>
                <p>Keine aktuellen Wetterdaten verfügbar</p>
              </div>
            </mat-tab>

            <mat-tab>
              <ng-template mat-tab-label>
                <mat-icon>calendar_month</mat-icon>&nbsp;Vorhersage
              </ng-template>
              <div class="tab-content">
                <app-weather-forecast [locationId]="location?.id || ''"></app-weather-forecast>
              </div>
            </mat-tab>

            <mat-tab>
              <ng-template mat-tab-label>
                <mat-icon>timeline</mat-icon>&nbsp;Verlauf
              </ng-template>
              <div class="tab-content">
                <mat-tab-group (selectedTabChange)="onTabChange($event)">
                  <mat-tab label="Temperaturverlauf (24h)">
                    <div class="chart-container" *ngIf="history24h.length > 0">
                      <canvas #chart24hCanvas></canvas>
                    </div>
                    <div *ngIf="history24h.length === 0" class="no-history">
                      <mat-icon>timeline</mat-icon>
                      <p>Noch keine Verlaufsdaten für 24 Stunden verfügbar</p>
                    </div>
                  </mat-tab>

                  <mat-tab label="Temperaturverlauf (7 Tage)">
                    <div class="chart-container" *ngIf="history7d.length > 0">
                      <canvas #chart7dCanvas></canvas>
                    </div>
                    <div *ngIf="history7d.length === 0" class="no-history">
                      <mat-icon>timeline</mat-icon>
                      <p>Noch keine Verlaufsdaten für 7 Tage verfügbar</p>
                    </div>
                  </mat-tab>

                  <mat-tab label="Verlaufstabelle">
                    <div class="table-wrapper" *ngIf="history7d.length > 0">
                      <table mat-table [dataSource]="history7d" class="history-table">
                        <ng-container matColumnDef="recorded_at">
                          <th mat-header-cell *matHeaderCellDef>Zeitpunkt</th>
                          <td mat-cell *matCellDef="let row">{{ row.recorded_at | date:'dd.MM.yy HH:mm' }}</td>
                        </ng-container>
                        <ng-container matColumnDef="temperature">
                          <th mat-header-cell *matHeaderCellDef>Temp.</th>
                          <td mat-cell *matCellDef="let row">{{ row.temperature | number:'1.1-1' }}°C</td>
                        </ng-container>
                        <ng-container matColumnDef="feels_like">
                          <th mat-header-cell *matHeaderCellDef>Gefühlt</th>
                          <td mat-cell *matCellDef="let row">{{ row.feels_like | number:'1.1-1' }}°C</td>
                        </ng-container>
                        <ng-container matColumnDef="humidity">
                          <th mat-header-cell *matHeaderCellDef>Feucht.</th>
                          <td mat-cell *matCellDef="let row">{{ row.humidity }}%</td>
                        </ng-container>
                        <ng-container matColumnDef="pressure">
                          <th mat-header-cell *matHeaderCellDef>Druck</th>
                          <td mat-cell *matCellDef="let row">{{ row.pressure }} hPa</td>
                        </ng-container>
                        <ng-container matColumnDef="wind_speed">
                          <th mat-header-cell *matHeaderCellDef>Wind</th>
                          <td mat-cell *matCellDef="let row">{{ row.wind_speed | number:'1.1-1' }} m/s</td>
                        </ng-container>
                        <ng-container matColumnDef="weather_description">
                          <th mat-header-cell *matHeaderCellDef>Wetter</th>
                          <td mat-cell *matCellDef="let row">{{ row.weather_description }}</td>
                        </ng-container>

                        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                      </table>
                    </div>
                    <div *ngIf="history7d.length === 0" class="no-history">
                      <mat-icon>table_chart</mat-icon>
                      <p>Noch keine Verlaufsdaten vorhanden</p>
                    </div>
                  </mat-tab>
                </mat-tab-group>
=======
        <!-- Tabs: Chart + Tabelle -->
        <mat-card class="history-card">
          <mat-tab-group (selectedTabChange)="onTabChange($event)">
            <mat-tab label="Temperaturverlauf (24h)">
              <div class="chart-container" *ngIf="history24h.length > 0">
                <canvas #chart24hCanvas></canvas>
              </div>
              <div *ngIf="history24h.length === 0" class="no-history">
                <mat-icon>timeline</mat-icon>
                <p>Noch keine Verlaufsdaten für 24 Stunden verfügbar</p>
              </div>
            </mat-tab>

            <mat-tab label="Temperaturverlauf (7 Tage)">
              <div class="chart-container" *ngIf="history7d.length > 0">
                <canvas #chart7dCanvas></canvas>
              </div>
              <div *ngIf="history7d.length === 0" class="no-history">
                <mat-icon>timeline</mat-icon>
                <p>Noch keine Verlaufsdaten für 7 Tage verfügbar</p>
              </div>
            </mat-tab>

            <mat-tab label="Verlaufstabelle">
              <div class="table-wrapper" *ngIf="history7d.length > 0">
                <table mat-table [dataSource]="history7d" class="history-table">
                  <ng-container matColumnDef="recorded_at">
                    <th mat-header-cell *matHeaderCellDef>Zeitpunkt</th>
                    <td mat-cell *matCellDef="let row">{{ row.recorded_at | date:'dd.MM.yy HH:mm' }}</td>
                  </ng-container>
                  <ng-container matColumnDef="temperature">
                    <th mat-header-cell *matHeaderCellDef>Temp.</th>
                    <td mat-cell *matCellDef="let row">{{ row.temperature | number:'1.1-1' }}°C</td>
                  </ng-container>
                  <ng-container matColumnDef="feels_like">
                    <th mat-header-cell *matHeaderCellDef>Gefühlt</th>
                    <td mat-cell *matCellDef="let row">{{ row.feels_like | number:'1.1-1' }}°C</td>
                  </ng-container>
                  <ng-container matColumnDef="humidity">
                    <th mat-header-cell *matHeaderCellDef>Feucht.</th>
                    <td mat-cell *matCellDef="let row">{{ row.humidity }}%</td>
                  </ng-container>
                  <ng-container matColumnDef="pressure">
                    <th mat-header-cell *matHeaderCellDef>Druck</th>
                    <td mat-cell *matCellDef="let row">{{ row.pressure }} hPa</td>
                  </ng-container>
                  <ng-container matColumnDef="wind_speed">
                    <th mat-header-cell *matHeaderCellDef>Wind</th>
                    <td mat-cell *matCellDef="let row">{{ row.wind_speed | number:'1.1-1' }} m/s</td>
                  </ng-container>
                  <ng-container matColumnDef="weather_description">
                    <th mat-header-cell *matHeaderCellDef>Wetter</th>
                    <td mat-cell *matCellDef="let row">{{ row.weather_description }}</td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                </table>
              </div>
              <div *ngIf="history7d.length === 0" class="no-history">
                <mat-icon>table_chart</mat-icon>
                <p>Noch keine Verlaufsdaten vorhanden</p>
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .detail-container {
      max-width: 1000px;
      margin: 24px auto;
      padding: 0 16px;
    }
    .back-btn {
      margin-bottom: 16px;
    }
    .loading-spinner {
      display: flex;
      justify-content: center;
      padding: 60px;
    }
    .current-weather-card {
      margin-bottom: 24px;
      border-radius: 12px !important;
    }
    .current-weather {
      display: flex;
      gap: 24px;
      padding: 24px;
      flex-wrap: wrap;
    }
    .current-left {
      flex: 1;
      min-width: 200px;
    }
    .current-left h2 {
      margin: 0 0 16px;
      color: #333;
    }
    .temp-big {
      font-size: 4rem;
      font-weight: 300;
      line-height: 1;
      color: #3f51b5;
    }
    .feels-like {
      font-size: 1rem;
      color: #999;
      margin-top: 8px;
    }
    .weather-desc {
      font-size: 1.2rem;
      text-transform: capitalize;
      color: #666;
      margin-top: 8px;
    }
    .current-right {
      flex: 1;
      min-width: 250px;
      text-align: center;
    }
    .big-icon {
      width: 96px;
      height: 96px;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 12px;
    }
    .detail-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .detail-cell mat-icon {
      color: #3f51b5;
    }
    .detail-value {
      font-size: 1.1rem;
      font-weight: 500;
    }
    .detail-label {
      font-size: 0.75rem;
      color: #999;
    }
    .recorded {
      margin-top: 16px;
      font-size: 0.8rem;
      color: #aaa;
    }
    .no-data-msg {
      text-align: center;
      padding: 40px;
      color: #ccc;
    }
    .no-data-msg mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
    }
<<<<<<< HEAD
    .main-tabs-card {
      border-radius: 12px !important;
    }
    .tab-content {
      padding: 16px;
    }
    .current-extended-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 16px;
      padding: 8px 0;
    }
    .ext-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px;
      background: #fafafa;
      border-radius: 12px;
      text-align: center;
    }
    .ext-cell mat-icon {
      color: #3f51b5;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }
    .ext-label {
      font-size: 0.8rem;
      color: #999;
    }
    .ext-value {
      font-size: 1.1rem;
      font-weight: 500;
      color: #333;
    }
    .ext-capitalize {
      text-transform: capitalize;
    }
=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
    .history-card {
      border-radius: 12px !important;
    }
    .chart-container {
      padding: 24px;
      height: 350px;
    }
    .table-wrapper {
      overflow-x: auto;
      padding: 16px;
    }
    .history-table {
      width: 100%;
    }
    .no-history {
      text-align: center;
      padding: 40px;
      color: #999;
    }
    .no-history mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #ccc;
    }
    .displayedColumns {
      font-size: 0.85rem;
    }
    @media (max-width: 600px) {
      .current-weather {
        flex-direction: column;
        padding: 16px;
      }
      .temp-big {
        font-size: 3rem;
      }
      .detail-container {
        padding: 0 8px;
        margin: 12px auto;
      }
    }
  `]
})
export class WeatherDetailComponent implements OnInit, OnDestroy {
  @ViewChild('chart24hCanvas') chart24hCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('chart7dCanvas') chart7dCanvas!: ElementRef<HTMLCanvasElement>;

  location: Location | null = null;
  latestWeather: WeatherData | null = null;
  history24h: WeatherData[] = [];
  history7d: WeatherData[] = [];
  loading = true;

<<<<<<< HEAD
  selectedMainTab = 0;
=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  displayedColumns = ['recorded_at', 'temperature', 'feels_like', 'humidity', 'pressure', 'wind_speed', 'weather_description'];

  private chart24h: Chart | null = null;
  private chart7d: Chart | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private supabaseService: SupabaseService,
    private weatherService: WeatherService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDetail(id);
    }
  }

  ngOnDestroy() {
    this.destroyCharts();
  }

  private destroyCharts() {
    if (this.chart24h) {
      this.chart24h.destroy();
      this.chart24h = null;
    }
    if (this.chart7d) {
      this.chart7d.destroy();
      this.chart7d = null;
    }
  }

  async loadDetail(locationId: string) {
    this.loading = true;
    try {
      const locations = await this.supabaseService.getLocations();
      this.location = locations.find(l => l.id === locationId) || null;
      if (!this.location) {
        this.router.navigate(['/dashboard']);
        return;
      }
      this.latestWeather = await this.supabaseService.getLatestWeatherForLocation(locationId);
      this.history24h = await this.supabaseService.getWeatherHistory(locationId, 24);
      this.history7d = await this.supabaseService.getWeatherHistoryDays(locationId, 7);
    } catch (err) {
      console.error('Fehler beim Laden der Details:', err);
    } finally {
      this.loading = false;
      // Charts nach dem nächsten Render-Zyklus erstellen
      setTimeout(() => this.buildCharts(), 100);
    }
  }

  private buildCharts() {
    this.destroyCharts();
    this.build24hChart();
    this.build7dChart();
  }

  private build24hChart() {
    if (!this.chart24hCanvas?.nativeElement || this.history24h.length === 0) return;
    const ctx = this.chart24hCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart24h = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.history24h.map(w =>
          new Date(w.recorded_at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
        ),
        datasets: [
          {
            label: 'Temperatur (°C)',
            data: this.history24h.map(w => w.temperature),
            borderColor: '#3f51b5',
            backgroundColor: 'rgba(63, 81, 181, 0.1)',
            fill: true,
            tension: 0.3
          },
          {
            label: 'Gefühlt (°C)',
            data: this.history24h.map(w => w.feels_like),
            borderColor: '#ff9800',
            backgroundColor: 'rgba(255, 152, 0, 0.05)',
            fill: false,
            tension: 0.3,
            borderDash: [5, 5]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          y: { title: { display: true, text: 'Temperatur (°C)' } },
          x: { ticks: { maxTicksLimit: 12 } }
        }
      }
    });
  }

  private build7dChart() {
    if (!this.chart7dCanvas?.nativeElement || this.history7d.length === 0) return;
    const ctx = this.chart7dCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart7d = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.history7d.map(w =>
          new Date(w.recorded_at).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
        ),
        datasets: [
          {
            label: 'Temperatur (°C)',
            data: this.history7d.map(w => w.temperature),
            borderColor: '#3f51b5',
            backgroundColor: 'rgba(63, 81, 181, 0.1)',
            fill: true,
            tension: 0.3
          },
          {
            label: 'Luftfeuchtigkeit (%)',
            data: this.history7d.map(w => w.humidity),
            borderColor: '#00bcd4',
            backgroundColor: 'rgba(0, 188, 212, 0.05)',
            fill: false,
            tension: 0.3,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          y: { title: { display: true, text: 'Temperatur (°C)' } },
          y1: {
            position: 'right',
            title: { display: true, text: 'Luftfeuchtigkeit (%)' },
            grid: { drawOnChartArea: false }
          },
          x: { ticks: { maxTicksLimit: 12 } }
        }
      }
    });
  }

  getIconUrl(icon: string): string {
    return this.weatherService.getIconUrl(icon);
  }

  getWindDir(deg: number): string {
    return this.weatherService.getWindDirection(deg);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

<<<<<<< HEAD
  onMainTabChange(event: any) {
    this.selectedMainTab = event.index;
    // Wenn Verlauf-Tab gewählt, Charts neu rendern
    if (event.index === 2) {
      setTimeout(() => this.buildCharts(), 200);
    }
  }

=======
>>>>>>> a0930f20b1d126277fc3bb8e086e9d6fd2ac94bb
  onTabChange(event: any) {
    // Charts müssen bei Tab-Wechsel neu gerendert werden,
    // da Canvas-Elemente in unsichtbaren Tabs nicht verfügbar sind
    setTimeout(() => this.buildCharts(), 100);
  }
}
