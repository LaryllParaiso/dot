import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SettingsPage } from './settings.page';
import { SettingsNotificationsPage } from './notifications.page';
import { SettingsPrivacySecurityPage } from './privacy-security.page';

const routes: Routes = [
  {
    path: '',
    component: SettingsPage,
  },
  {
    path: 'notifications',
    component: SettingsNotificationsPage,
  },
  {
    path: 'privacy-security',
    component: SettingsPrivacySecurityPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettingsPageRoutingModule {}
