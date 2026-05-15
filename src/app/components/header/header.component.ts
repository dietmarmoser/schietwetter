import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="header-toolbar">
      <mat-icon class="app-icon">thunderstorm</mat-icon>
      <span class="app-title">Schietwetter</span>
      <span class="spacer"></span>
      <nav class="nav-links">
        <a mat-button routerLink="/dashboard" routerLinkActive="active-link">
          <mat-icon>dashboard</mat-icon>
          <span class="nav-label">Dashboard</span>
        </a>
        <a mat-button routerLink="/locations" routerLinkActive="active-link">
          <mat-icon>place</mat-icon>
          <span class="nav-label">Orte</span>
        </a>
      </nav>
    </mat-toolbar>
  `,
  styles: [`
    .header-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .app-icon {
      margin-right: 8px;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }
    .app-title {
      font-size: 1.4rem;
      font-weight: 500;
      letter-spacing: 1px;
    }
    .spacer {
      flex: 1 1 auto;
    }
    .nav-links a {
      color: white;
      margin-left: 8px;
    }
    .active-link {
      background: rgba(255,255,255,0.15) !important;
      border-radius: 4px;
    }
    .nav-label {
      margin-left: 4px;
    }
    @media (max-width: 600px) {
      .nav-label { display: none; }
      .app-title { font-size: 1.1rem; }
    }
  `]
})
export class HeaderComponent {}
