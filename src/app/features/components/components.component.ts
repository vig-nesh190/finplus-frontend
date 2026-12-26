import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NOW, R, activateScreen, iso, refreshScreen, st } from '../../shared/workspace';

@Component({
  selector: 'finplus-components',
  styleUrl: './components.component.css',
  templateUrl: './components.component.html',
})
export class ComponentsComponent implements AfterViewInit {
  get selectedTab() {
    return st('demo').tab;
  }
  get tabMessage() {
    return (
      {
        Overview: 'The first tab is open.',
        Loans: 'The Loans tab is open.',
        Payments: 'The Payments tab is open.',
      } as Record<string, string>
    )[this.selectedTab];
  }
  readonly today = iso(NOW);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}

st('demo').tab = 'Overview';
R.demo = () => refreshScreen();
