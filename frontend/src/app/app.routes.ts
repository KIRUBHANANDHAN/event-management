import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard.guard';
import { adminGuard } from './guards/admin-guard.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'add',
        canActivate: [authGuard, adminGuard],
        loadComponent: () => import('./event-crud/event-crud.component').then(m => m.EventCrudComponent)
    },
    {
        path: 'events',
        canActivate: [authGuard],
        loadComponent: () => import('./event-list/event-list.component').then(m => m.EventListComponent)
    },
    {
        path: 'admin-dashboard',
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
            import('./dashboard/admin-dashboard/admin-dashboard.component')
                .then(m => m.AdminDashboardComponent)
    },
    {
        path: 'user-dashboard',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./dashboard/user-dashboard/user-dashboard.component')
                .then(m => m.UserDashboardComponent)
    },

    {
        path: 'my-bookings',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./booking/my-bookings/my-bookings.component')
                .then(m => m.MyBookingsComponent)
    },

    {
        path: 'reset-password/:token',
        loadComponent: () =>
            import('./auth/reset-password/reset-password.component')
                .then(m => m.ResetPasswordComponent)
    },

    {
        path: 'forgot-password',
        loadComponent: () =>
            import('./auth/forgot-password/forgot-password.component')
                .then(m => m.ForgotPasswordComponent)
    },

    {
        path: 'admin-bookings',
        canActivate: [authGuard, adminGuard],
        loadComponent: () =>
            import('./booking/admin-bookings/admin-bookings.component')
                .then(m => m.AdminBookingsComponent)
    },

    {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./profile/profile.component')
                .then(m => m.ProfileComponent)
    }

];
