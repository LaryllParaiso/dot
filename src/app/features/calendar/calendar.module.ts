import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { CalendarPageRoutingModule } from './calendar-routing.module';
import { CalendarDayPage } from './calendar-day.page';
import { CalendarPage } from './calendar.page';
import { CalendarTimelinePage } from './timeline.page';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, CalendarPageRoutingModule],
  declarations: [CalendarPage, CalendarDayPage, CalendarTimelinePage],
})
export class CalendarPageModule {}
