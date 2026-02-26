import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CalendarDayPage } from './calendar-day.page';
import { CalendarPage } from './calendar.page';
import { CalendarTimelinePage } from './timeline.page';

const routes: Routes = [
  {
    path: '',
    component: CalendarPage,
  },
  {
    path: 'day/:date',
    component: CalendarDayPage,
  },
  {
    path: 'timeline',
    component: CalendarTimelinePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CalendarPageRoutingModule {}
