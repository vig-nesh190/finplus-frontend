import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataTableComponent } from '../../shared/data-table/data-table.component';
import { LoansComponent } from './loans.component';

@NgModule({
  declarations: [LoansComponent],
  imports: [
    DataTableComponent,
    RouterModule.forChild([
      {
        // Reuse the screen and its tab controls across these URLs.
        matcher: (segments) =>
          segments.length === 0 ||
          (segments.length === 1 && ['active', 'overdue', 'closed'].includes(segments[0].path))
            ? { consumed: segments }
            : null,
        component: LoansComponent,
      },
    ]),
  ],
})
export class LoansModule {}
