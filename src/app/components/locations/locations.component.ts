import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { SupabaseService } from '../../services/supabase.service';
import { WeatherService } from '../../services/weather.service';
import { Location } from '../../models/location.model';
import { GeocodingResult } from '../../models/weather.model';

@Component({
  selector: 'app-locations',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatListModule, MatProgressSpinnerModule, MatSnackBarModule,
    MatDividerModule, MatAutocompleteModule
  ],
  template: `
    <div class="locations-container">
      <!-- Ort hinzufügen -->
      <mat-card class="add-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>add_location</mat-icon> Neuen Ort hinzufügen
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="search-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Ort suchen (z.B. "Berlin" oder "Hamburg, DE")</mat-label>
              <input matInput [(ngModel)]="searchQuery" (keyup.enter)="searchLocation()"
                     placeholder="Ortsname eingeben...">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="searchLocation()"
                    [disabled]="searching || !searchQuery.trim()">
              <mat-icon>search</mat-icon> Suchen
            </button>
          </div>

          <div *ngIf="searching" class="loading-spinner">
            <mat-spinner diameter="30"></mat-spinner>
            <span>Suche...</span>
          </div>

          <div *ngIf="searchResults.length > 0" class="search-results">
            <h4>Suchergebnisse:</h4>
            <mat-list>
              <mat-list-item *ngFor="let result of searchResults" class="result-item"
                             (click)="addFromResult(result)">
                <mat-icon matListItemIcon>place</mat-icon>
                <div matListItemTitle>{{ result.name }}, {{ result.country }}</div>
                <div matListItemLine>
                  {{ result.state ? result.state + ' | ' : '' }}
                  Lat: {{ result.lat.toFixed(4) }}, Lon: {{ result.lon.toFixed(4) }}
                </div>
                <button mat-icon-button matListItemMeta color="primary"
                        (click)="addFromResult(result); $event.stopPropagation()">
                  <mat-icon>add_circle</mat-icon>
                </button>
              </mat-list-item>
            </mat-list>
          </div>

          <div *ngIf="searchResults.length === 0 && searchDone && !searching" class="no-results">
            <mat-icon>search_off</mat-icon>
            <span>Keine Ergebnisse gefunden</span>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Gespeicherte Orte -->
      <mat-card class="locations-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>my_location</mat-icon> Gespeicherte Orte ({{ locations.length }})
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading && locations.length === 0" class="empty-state">
            <mat-icon class="empty-icon">location_off</mat-icon>
            <p>Noch keine Orte gespeichert.</p>
            <p>Suche oben nach einem Ort, um ihn hinzuzufügen.</p>
          </div>

          <mat-list *ngIf="locations.length > 0">
            <mat-list-item *ngFor="let loc of locations">
              <mat-icon matListItemIcon color="primary">place</mat-icon>
              <div matListItemTitle>{{ loc.name }}, {{ loc.country }}</div>
              <div matListItemLine>
                Lat: {{ loc.latitude }}, Lon: {{ loc.longitude }}
              </div>
              <button mat-icon-button matListItemMeta color="warn"
                      (click)="deleteLocation(loc)" title="Ort löschen">
                <mat-icon>delete</mat-icon>
              </button>
            </mat-list-item>
          </mat-list>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .locations-container {
      max-width: 800px;
      margin: 24px auto;
      padding: 0 16px;
    }
    .add-card, .locations-card {
      margin-bottom: 24px;
    }
    mat-card-header {
      margin-bottom: 16px;
    }
    mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .search-row {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .search-field {
      flex: 1;
    }
    .search-row button {
      margin-top: 4px;
      height: 56px;
    }
    .loading-spinner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 24px;
    }
    .search-results {
      margin-top: 16px;
    }
    .search-results h4 {
      margin: 0 0 8px 0;
      color: #666;
    }
    .result-item {
      cursor: pointer;
      border-radius: 8px;
      margin-bottom: 4px;
    }
    .result-item:hover {
      background: rgba(63, 81, 181, 0.08);
    }
    .no-results {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 24px;
      color: #999;
    }
    .empty-state {
      text-align: center;
      padding: 40px 16px;
      color: #999;
    }
    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
    }
    @media (max-width: 600px) {
      .search-row {
        flex-direction: column;
      }
      .search-row button {
        width: 100%;
        height: auto;
      }
      .locations-container {
        padding: 0 8px;
        margin: 12px auto;
      }
    }
  `]
})
export class LocationsComponent implements OnInit {
  locations: Location[] = [];
  searchQuery = '';
  searchResults: GeocodingResult[] = [];
  loading = true;
  searching = false;
  searchDone = false;

  constructor(
    private supabaseService: SupabaseService,
    private weatherService: WeatherService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadLocations();
  }

  async loadLocations() {
    this.loading = true;
    try {
      this.locations = await this.supabaseService.getLocations();
    } catch (err) {
      this.snackBar.open('Fehler beim Laden der Orte', 'OK', { duration: 3000 });
    } finally {
      this.loading = false;
    }
  }

  searchLocation() {
    if (!this.searchQuery.trim()) return;
    this.searching = true;
    this.searchDone = false;
    this.searchResults = [];
    this.weatherService.searchLocation(this.searchQuery).subscribe({
      next: (results) => {
        this.searchResults = results;
        this.searching = false;
        this.searchDone = true;
      },
      error: () => {
        this.snackBar.open('Fehler bei der Suche', 'OK', { duration: 3000 });
        this.searching = false;
        this.searchDone = true;
      }
    });
  }

  async addFromResult(result: GeocodingResult) {
    try {
      await this.supabaseService.addLocation({
        name: result.name,
        country: result.country,
        latitude: result.lat,
        longitude: result.lon
      });
      this.snackBar.open(`${result.name} hinzugefügt!`, 'OK', { duration: 2000 });
      this.searchResults = [];
      this.searchQuery = '';
      this.searchDone = false;
      await this.loadLocations();
    } catch (err) {
      this.snackBar.open('Fehler beim Hinzufügen', 'OK', { duration: 3000 });
    }
  }

  async deleteLocation(loc: Location) {
    if (!confirm(`"${loc.name}" wirklich löschen? Alle Wetterdaten werden ebenfalls gelöscht.`)) return;
    try {
      await this.supabaseService.deleteLocation(loc.id);
      this.snackBar.open(`${loc.name} gelöscht`, 'OK', { duration: 2000 });
      await this.loadLocations();
    } catch (err) {
      this.snackBar.open('Fehler beim Löschen', 'OK', { duration: 3000 });
    }
  }
}
