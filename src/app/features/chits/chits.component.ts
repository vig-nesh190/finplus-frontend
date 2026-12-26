import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  R,
  activateScreen,
  alternateAvatar,
  chits,
  cust,
  customerInitials,
  date,
  dm,
  group,
  inr,
  refreshScreen,
  st,
  tabColors,
  table,
} from '../../shared/workspace';

@Component({
  selector: 'finplus-chits',
  styleUrl: './chits.component.css',
  templateUrl: './chits.component.html',
})
export class ChitsComponent implements AfterViewInit {
  readonly groups = chits;
  readonly money = inr;
  readonly date = dm;
  get selectedGroup() {
    return group;
  }
  get nextAuction() {
    return dm(new Date(Math.min(...chits.map((c) => +c.auction))));
  }
  paid(c: (typeof chits)[number]) {
    return c.members.filter((m) => m.paid).length;
  }
  readonly person = cust;
  readonly avatar = customerInitials;
  readonly isAlternate = alternateAvatar;

  readonly tabDot = (name: string) => tabColors[name];
  readonly state = st('chit');
  get current() {
    return chits.find((c) => c.id === group)!;
  }
  prize(id: string) {
    return this.current.auctions.find((a) => a.cust === id);
  }
  get facts() {
    const c = this.current,
      paid = this.paid(c);
    return [
      ['Chit value', inr(c.value)],
      ['Members', c.size],
      ['Monthly instalment', inr(c.inst)],
      ['Current month', c.month + ' of ' + c.size],
      ['Next auction', date(c.auction)],
      ['Foreman commission', '5%'],
      ['Collected this month', inr(paid * c.inst)],
      ['Pending this month', inr((c.size - paid) * c.inst)],
    ];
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

R.chit = () => {
  const c = chits.find((x) => x.id === group)!,
    s = st('chit'),
    paid = c.members.filter((m) => m.paid).length;
  s.tabs = [['Members', c.size], ['Auctions', c.auctions.length], ['Details']];
  if (s.tab === 'Details') return refreshScreen();
  if (s.tab === 'Auctions')
    return table(
      'chit',
      [
        { k: 'm', t: 'Month', v: (a) => a.month, h: (a) => 'Month ' + a.month },
        { k: 'w', t: 'Winner', v: (a) => cust(a.cust).name },
        { k: 'd', t: 'Discount', r: 1, v: (a) => a.discount, h: (a) => inr(a.discount) },
        {
          k: 'z',
          t: 'Prize paid',
          r: 1,
          v: (a) => c.value - a.discount,
          h: (a) => inr(c.value - a.discount),
        },
        { k: 'v', t: 'Dividend per member', r: 1, v: (a) => a.dividend, h: (a) => inr(a.dividend) },
      ],
      [...c.auctions].reverse(),
    );
  table(
    'chit',
    [
      { k: 'n', t: 'Member', v: (m) => cust(m.cust).name },
      { k: 'p', t: 'Phone', nw: 1, h: (m) => cust(m.cust).phone },
      { k: 'w', t: 'Prize', v: (m) => c.auctions.find((a) => a.cust === m.cust)?.month || 99 },
      { k: 'i', t: 'Instalment', r: 1, h: () => inr(c.inst) },
      { k: 's', t: 'This month', v: (m) => (m.paid ? 1 : 0) },
      { k: 'x', t: '' },
    ],
    c.members,
  );
};
