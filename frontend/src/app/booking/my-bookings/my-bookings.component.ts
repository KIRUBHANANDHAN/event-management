
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.scss'
})
export class MyBookingsComponent implements OnInit {

  private http = inject(HttpClient);

  bookings: any[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<any>(
      'http://localhost:1997/api/bookings/my-bookings'
    ).subscribe({
      next: (response) => {
        this.bookings = response.data || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('My bookings API error:', error);
        this.errorMessage = 'Unable to load your bookings.';
        this.isLoading = false;
      }
    });
  }


cancelBooking(bookingId: string): void {

  const confirmed = window.confirm(
    'Are you sure you want to cancel this booking?'
  );

  if (!confirmed) {
    return;
  }

  this.http.patch<any>(
    `http://localhost:1997/api/bookings/cancel/${bookingId}`,
    {}
  ).subscribe({
    next: (response) => {

      if (response.success) {
        // Update booking status immediately
        this.bookings = this.bookings.map(booking =>
          booking._id === bookingId
            ? { ...booking, status: 'cancelled' }
            : booking
        );

      }

    },
    error: (error) => {
      console.error('Cancel booking error:', error);

      alert(
        error.error?.message || 'Unable to cancel booking.'
      );
    }
  });
}

}
