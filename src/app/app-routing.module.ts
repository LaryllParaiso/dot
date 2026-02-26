import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

import { PinGuard } from './core/guards/pin.guard';

const routes: Routes = [
  {
    path: 'splash',
    loadChildren: () => import('./features/splash/splash.module').then(m => m.SplashPageModule)
  },
  {
    path: 'pin',
    loadChildren: () => import('./features/pin/pin.module').then(m => m.PinPageModule)
  },
  {
    path: 'onboarding',
    loadChildren: () => import('./features/onboarding/onboarding.module').then(m => m.OnboardingPageModule)
  },
  {
    path: 'profile',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/profile/profile.module').then(m => m.ProfilePageModule)
  },
  {
    path: 'settings',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/settings/settings.module').then(m => m.SettingsPageModule)
  },
  {
    path: 'cycles/:id',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/cycle-detail/cycle-detail.module').then(m => m.CycleDetailPageModule)
  },
  {
    path: 'calendar',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/calendar/calendar.module').then(m => m.CalendarPageModule)
  },
  {
    path: 'insights',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/insights/insights.module').then(m => m.InsightsPageModule)
  },
  {
    path: 'education',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/education/education.module').then(m => m.EducationPageModule)
  },
  {
    path: 'home',
    canActivate: [PinGuard],
    loadChildren: () => import('./features/home/home.module').then(m => m.HomePageModule)
  },
  {
    path: '',
    redirectTo: 'splash',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'splash'
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
