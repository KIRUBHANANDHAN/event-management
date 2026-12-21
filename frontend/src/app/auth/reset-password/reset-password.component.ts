import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../environments/environment';


@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent {

   token = '';
  password = '';
  confirmPassword = '';

  message = '';
  errorMessage = '';
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {
    this.token = this.route.snapshot.paramMap.get('token') || '';
  }

  resetPassword() {

    this.message = '';
    this.errorMessage = '';

    if (!this.password || this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    this.loading = true;

    this.http.post<any>(
      `${environment.apiUrl}/auth/reset-password/${this.token}`,
      { password: this.password }
    ).subscribe({
      next: (response) => {
        this.loading = false;
        this.message = response.message;

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to reset password';
      }
    });
  }
}
