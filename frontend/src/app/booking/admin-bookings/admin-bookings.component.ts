
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-bookings.component.html',
  styleUrl: './admin-bookings.component.scss'
})
export class AdminBookingsComponent implements OnInit {

  bookings: any[] = [];
  isLoading = false;
  errorMessage = '';

  totalBookings = 0;
  confirmedBookings = 0;
  cancelledBookings = 0;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.getAllBookings();
  }

  getAllBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<any>(
      `${environment.apiUrl}/bookings/all`
    ).subscribe({
      next: (response) => {
        this.bookings = response.data;

        this.totalBookings = this.bookings.length;

        this.confirmedBookings = this.bookings.filter(
          booking => booking.status === 'confirmed'
        ).length;

        this.cancelledBookings = this.bookings.filter(
          booking => booking.status === 'cancelled'
        ).length;

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Get all bookings error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load bookings';

        this.isLoading = false;
      }
    });
  }

  selectedStatus = 'all';

  get filteredBookings() {
    if (this.selectedStatus === 'all') {
      return this.bookings;
    }

    return this.bookings.filter(
      booking => booking.status === this.selectedStatus
    );
  }
}
