import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { confirmLeaveLoan } from '../../shared/workspace';
import { NewLoanComponent } from './new-loan.component';

@NgModule({
  declarations: [NewLoanComponent],
  imports: [
    RouterModule.forChild([
      { path: '', component: NewLoanComponent, canDeactivate: [confirmLeaveLoan] },
    ]),
  ],
})
export class NewLoanModule {}
