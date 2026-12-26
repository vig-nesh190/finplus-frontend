import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SettingsComponent } from './settings.component';

@NgModule({
  declarations: [SettingsComponent],
  imports: [RouterModule.forChild([{ path: '', component: SettingsComponent }])],
})
export class SettingsModule {}
