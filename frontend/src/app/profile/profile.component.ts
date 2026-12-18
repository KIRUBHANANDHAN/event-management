
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule , FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {

  private http = inject(HttpClient);

  profile: any = null;
  isLoading = true;
  errorMessage = '';

  isEditMode = false;
  isSaving = false;
  successMessage = '';

  editProfile = {
    name: '',
    email: ''
  };

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.http.get<any>('http://localhost:1997/api/auth/profile')
      .subscribe({
        next: (response) => {
          this.profile = response.data;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Profile API error:', error);
          this.errorMessage = 'Unable to load profile details.';
          this.isLoading = false;
        }
      });
  }

  enableEdit(): void {
  this.editProfile = {
    name: this.profile.name,
    email: this.profile.email
  };

  this.isEditMode = true;
  this.successMessage = '';
  this.errorMessage = '';
}

cancelEdit(): void {
  this.isEditMode = false;
  this.successMessage = '';
}

updateProfile(): void {
  this.isSaving = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.http.put<any>(
    'http://localhost:1997/api/auth/profile',
    this.editProfile
  ).subscribe({
    next: (response) => {
      this.profile = response.data;
      this.isEditMode = false;
      this.isSaving = false;
      this.successMessage = 'Profile updated successfully!';
    },
    error: (error) => {
      this.errorMessage =
        error.error?.errors?.[0]?.msg ||
        error.error?.message ||
        'Unable to update profile.';

      this.isSaving = false;
    }
  });
}
}
