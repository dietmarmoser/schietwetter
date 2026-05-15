import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LocationsComponent } from './components/locations/locations.component';
import { WeatherDetailComponent } from './components/weather-detail/weather-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'locations', component: LocationsComponent },
  { path: 'detail/:id', component: WeatherDetailComponent },
  { path: '**', redirectTo: '/dashboard' }
];
