import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { activateScreen, look } from '../../shared/workspace';

@Component({
  selector: 'finplus-settings',
  styleUrl: './settings.component.css',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements AfterViewInit {
  get preferences() {
    return look;
  }
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}
