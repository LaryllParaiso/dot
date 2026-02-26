import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { SettingsPageRoutingModule } from './settings-routing.module';
import { SettingsNotificationsPage } from './notifications.page';
import { SettingsPrivacySecurityPage } from './privacy-security.page';
import { SettingsPage } from './settings.page';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, SettingsPageRoutingModule],
  declarations: [SettingsPage, SettingsNotificationsPage, SettingsPrivacySecurityPage],
})
export class SettingsPageModule {}
