
import { Component } from '@angular/core';
import { EventServiceService } from '../../services/event-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatPaginator
  ],
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.scss'
})
export class EventListComponent {

  events: any[] = [];
  paginatedEvents: any[] = [];

  pageSize = 2;
  currentPage = 0;
  searchTerm: string = '';
  filteredEvents: any[] = [];

  constructor(
    private eventService: EventServiceService,
    private router: Router,
    private authService: AuthService,
    private http: HttpClient
  ) {}

  get isAdmin(): boolean {
    return this.authService.getUserRole() === 'admin';
  }

  get isUser(): boolean {
    return this.authService.getUserRole() === 'user';
  }

  ngOnInit(): void {
    this.loadEvents();
  }

  applyFilter() {
    const term = this.searchTerm.toLowerCase();
    this.filteredEvents = this.events.filter(event =>
      event.title.toLowerCase().includes(term) ||
      event.location.toLowerCase().includes(term)
    );

    this.currentPage = 0;
    this.updatePaginatedEvents();
  }

  loadEvents() {
    this.eventService.getEvents().subscribe((res: any) => {
      console.log('events list', res);
      if (res.success && res.data) {
        this.events = res.data;
        this.filteredEvents = [...this.events];
      }
      this.updatePaginatedEvents();
    });
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.updatePaginatedEvents();
  }

  updatePaginatedEvents() {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedEvents = this.filteredEvents.slice(startIndex, endIndex);
  }

  onEdit(event: any) {
    this.router.navigate(['/add'], { state: { id: event } });
  }

  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this event?')) {
      this.eventService.deleteEvent(`${id}`).subscribe(() => {
        this.loadEvents();
      });
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  bookEvent(event: any): void {

    const quantityInput = window.prompt(
      `How many tickets do you want to book for ${event.title}?`,
      '1'
    );

    if (quantityInput === null) {
      return;
    }

    const quantity = Number(quantityInput);

    if (!Number.isInteger(quantity) || quantity < 1) {
      alert('Please enter a valid ticket quantity.');
      return;
    }

    const confirmed = window.confirm(
      `Confirm booking of ${quantity} ticket(s) for ${event.title}?`
    );

    if (!confirmed) {
      return;
    }

    this.http.post<any>(
      `${environment.apiUrl}/bookings/create`,
      {
        eventId: event._id,
        quantity: quantity
      }
    ).subscribe({
      next: (response) => {
        alert(response.message || 'Booking successful!');
        this.router.navigate(['/my-bookings']);
      },
      error: (error) => {
        console.error('Booking error:', error);

        alert(
          error.error?.message || 'Unable to book this event.'
        );
      }
    });
  }
}
