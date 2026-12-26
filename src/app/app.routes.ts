import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { ShellComponent } from './layout/shell.component';
import { inside } from './shared/workspace';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [() => (inside() ? inject(Router).parseUrl('/dashboard') : true)],
    loadChildren: () => import('./features/login/login.module').then((m) => m.LoginModule),
  },
  {
    path: '',
    component: ShellComponent,
    canMatch: [() => inside() || inject(Router).parseUrl('/login')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.module').then((m) => m.DashboardModule),
      },
      {
        path: 'collection',
        loadChildren: () =>
          import('./features/collection/collection.module').then((m) => m.CollectionModule),
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('./features/customers/customers.module').then((m) => m.CustomersModule),
      },
      {
        path: 'loans',
        loadChildren: () => import('./features/loans/loans.module').then((m) => m.LoansModule),
      },
      {
        path: 'new-loan',
        loadChildren: () => import('./features/new-loan/new-loan.module').then((m) => m.NewLoanModule),
      },
      {
        path: 'chits',
        loadChildren: () => import('./features/chits/chits.module').then((m) => m.ChitsModule),
      },
      {
        path: 'settings',
        loadChildren: () => import('./features/settings/settings.module').then((m) => m.SettingsModule),
      },
      {
        path: 'components',
        loadChildren: () =>
          import('./features/components/components.module').then((m) => m.ComponentsModule),
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
