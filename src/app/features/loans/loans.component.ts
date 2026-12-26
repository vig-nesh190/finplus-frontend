import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  AREAS,
  R,
  activateScreen,
  alternateAvatar,
  cust,
  customerInitials,
  has,
  inr,
  left,
  loans,
  plural,
  st,
  status,
  sum,
  tabColors,
  table,
} from '../../shared/workspace';

@Component({
  selector: 'finplus-loans',
  styleUrl: './loans.component.css',
  templateUrl: './loans.component.html',
})
export class LoansComponent implements AfterViewInit {
  readonly filters = st('loan');
  readonly areas = AREAS;
  get summary() {
    const open = loans.filter((loan) => left(loan) > 0);
    return inr(sum(open, left)) + ' outstanding in ' + plural(open.length, 'open loan');
  }
  readonly person = cust;
  readonly avatar = customerInitials;
  readonly isAlternate = alternateAvatar;
  readonly money = inr;
  readonly tabDot = (name: string) => tabColors[name];
  readonly state = st('loan');
  readonly rowStatus = status;
  repaid(row: (typeof loans)[number]) {
    return Math.round((row.paid / row.total) * 100);
  }
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    this.route.url.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const path = this.route.snapshot.pathFromRoot
        .flatMap((route) => route.url.map((segment) => segment.path))
        .join('/');
      activateScreen(path, () => this.changeDetector.detectChanges());
    });
  }
}

R.loan = () => {
  const s = st('loan'),
    base = loans.filter(
      (l) => has(s.q, cust(l.cust).name, l.id) && (!s.area || cust(l.cust).area === s.area),
    ),
    n = (k: string) => base.filter((l) => status(l) === k).length;
  s.tabs = [
    ['All', base.length],
    ['Active', n('Active')],
    ['Overdue', n('Overdue')],
    ['Closed', n('Closed')],
  ];
  table(
    'loan',
    [
      { k: 'c', t: 'Customer', v: (l) => cust(l.cust).name },
      { k: 'p', t: 'Loan', r: 1, v: (l) => l.principal, h: (l) => inr(l.principal) },
      { k: 'd', t: 'Instalment', r: 1, v: (l) => l.due },
      {
        k: 'g',
        t: 'Repaid',
        v: (l) => l.paid / l.total,
        x: (l) => Math.round((l.paid / l.total) * 100) + '%',
      },
      { k: 'b', t: 'Balance', r: 1, v: left, h: (l) => inr(left(l)) },
      { k: 's', t: 'Status', v: status, x: status },
      { k: 'x', t: '' },
    ],
    base.filter((l) => s.tab === 'All' || status(l) === s.tab),
    { empty: 'No loans here', hint: 'Change the tab, search or area.' },
  );
};
