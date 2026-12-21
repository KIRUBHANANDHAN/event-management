
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.scss'
})
export class UserDashboardComponent implements OnInit {

  private http = inject(HttpClient);
  private router = inject(Router);

  dashboardData: any = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.http.get<any>(
      `${environment.apiUrl}/dashboard/user`
    ).subscribe({
      next: (response) => {
        if (response.success) {
          this.dashboardData = response.data;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('User dashboard error:', error);
        this.errorMessage = 'Unable to load dashboard.';
        this.isLoading = false;
      }
    });
  }

  browseEvents(): void {
    this.router.navigate(['/events']);
  }
}
