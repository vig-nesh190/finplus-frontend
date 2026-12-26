import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DataTableComponent } from '../../shared/data-table/data-table.component';
import { ChitsComponent } from './chits.component';

@NgModule({
  declarations: [ChitsComponent],
  imports: [
    DataTableComponent,
    RouterModule.forChild([
      {
        // Reuse the screen and its tab controls across these URLs.
        matcher: (segments) =>
          segments.length === 0 ||
          (segments.length === 1 && ['auctions', 'details'].includes(segments[0].path))
            ? { consumed: segments }
            : null,
        component: ChitsComponent,
      },
    ]),
  ],
})
export class ChitsModule {}
