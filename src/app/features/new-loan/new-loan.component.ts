import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { activateScreen, customers, dayAt, iso } from '../../shared/workspace';

@Component({
  selector: 'finplus-new-loan',
  styleUrl: './new-loan.component.css',
  templateUrl: './new-loan.component.html',
})
export class NewLoanComponent implements AfterViewInit {
  get customers() {
    return [...customers].sort((a, b) => a.name.localeCompare(b.name));
  }
  readonly firstDate = iso(dayAt(1));
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}
