import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AREAS,
  R,
  activateScreen,
  alternateAvatar,
  chits,
  cust,
  customerInitials,
  customers,
  has,
  inr,
  left,
  loans,
  owes,
  st,
  table,
} from '../../shared/workspace';

@Component({
  selector: 'finplus-customers',
  styleUrl: './customers.component.css',
  templateUrl: './customers.component.html',
})
export class CustomersComponent implements AfterViewInit {
  readonly filters = st('cust');
  readonly areas = AREAS;
  readonly customers = customers;
  readonly person = cust;
  readonly avatar = customerInitials;
  readonly isAlternate = alternateAvatar;
  readonly money = inr;
  readonly state = st('cust');
  readonly customerActions = [
    { key: 'cust', label: 'View', icon: '#i-eye' },
    { key: 'cust-form', label: 'Edit', icon: '#i-pencil' },
  ];
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}

R.cust = () => {
  const s = st('cust');
  table(
    'cust',
    [
      { k: 'n', t: 'Customer', v: (c) => c.name },
      { k: 'p', t: 'Phone', nw: 1, h: (c) => c.phone, x: (c) => c.phone },
      { k: 'a', t: 'Area', v: (c) => c.area, h: (c) => c.area },
      {
        k: 'l',
        t: 'Open loans',
        r: 1,
        v: (c) => loans.filter((l) => l.cust === c.id && left(l) > 0).length,
        h: (c) => loans.filter((l) => l.cust === c.id && left(l) > 0).length || '–',
      },
      {
        k: 'g',
        t: 'Chit groups',
        r: 1,
        v: (c) => chits.filter((g) => g.members.some((m) => m.cust === c.id)).length,
        h: (c) => chits.filter((g) => g.members.some((m) => m.cust === c.id)).length || '–',
      },
      { k: 'o', t: 'Outstanding', r: 1, v: owes, h: (c) => (owes(c) ? inr(owes(c)) : '–') },
      { k: 'x', t: '' },
    ],
    customers.filter(
      (c) => has(s.q, c.name, c.phone, c.phone.replace(' ', ''), c.id) && (!s.area || c.area === s.area),
    ),
    { empty: 'No customer found', hint: 'Try another name, phone number or area.' },
  );
};
