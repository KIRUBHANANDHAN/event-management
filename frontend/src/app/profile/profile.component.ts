
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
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

  showPasswordForm = false;
  isChangingPassword = false;

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.http.get<any>(`${environment.apiUrl}/auth/profile`)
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
      `${environment.apiUrl}/auth/profile`,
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

  changePassword(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.passwordData.currentPassword ||
      !this.passwordData.newPassword ||
      !this.passwordData.confirmPassword
    ) {
      this.errorMessage = 'All password fields are required.';
      return;
    }

    if (this.passwordData.newPassword.length < 8) {
      this.errorMessage = 'New password must contain at least 8 characters.';
      return;
    }

    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    this.isChangingPassword = true;

    const payload = {
      currentPassword: this.passwordData.currentPassword,
      newPassword: this.passwordData.newPassword
    };

    this.http.patch<any>(
      `${environment.apiUrl}/auth/change-password`,
      payload
    ).subscribe({
      next: (response) => {
        this.successMessage = response.message;
        this.isChangingPassword = false;
        this.showPasswordForm = false;

        this.passwordData = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to change password.';

        this.isChangingPassword = false;
      }
    });
  }

  togglePasswordForm(): void {
    this.showPasswordForm = !this.showPasswordForm;
    this.errorMessage = '';
    this.successMessage = '';
  }
}
