import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AREAS,
  NOW,
  R,
  activateScreen,
  alternateAvatar,
  cust,
  customerInitials,
  dueState,
  dues,
  has,
  inr,
  log,
  sameDay,
  st,
  sum,
  tabColors,
  table,
  today,
} from '../../shared/workspace';

@Component({
  selector: 'finplus-collection',
  styleUrl: './collection.component.css',
  templateUrl: './collection.component.html',
})
export class CollectionComponent implements AfterViewInit {
  readonly filters = st('due');
  readonly areas = AREAS;
  get totals() {
    return today();
  }
  readonly dues = dues;
  readonly money = inr;
  received(mode: string) {
    return sum(
      log.filter((p) => sameDay(p.at, NOW) && p.mode === mode),
      (p) => p.amt,
    );
  }
  readonly person = cust;
  readonly avatar = customerInitials;
  readonly isAlternate = alternateAvatar;

  readonly tabDot = (name: string) => tabColors[name];
  readonly state = st('due');
  readonly rowStatus = dueState;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}

st('due').tab = 'Pending';
R.due = () => {
  const s = st('due'),
    base = dues.filter(
      (d) => has(s.q, cust(d.cust).name, d.ref) && (!s.area || cust(d.cust).area === s.area),
    );
  const wait = base.filter((d) => d.got < d.due),
    done = base.filter((d) => d.got >= d.due);
  s.tabs = [
    ['Pending', wait.length],
    ['Collected', done.length],
    ['All', base.length],
  ];
  table(
    'due',
    [
      { k: 'c', t: 'Customer', v: (d) => cust(d.cust).name },
      { k: 't', t: 'Type', v: (d) => d.type, x: (d) => d.type },
      { k: 'r', t: 'Ref', v: (d) => d.ref, h: (d) => d.ref },
      { k: 'd', t: 'Due', r: 1, v: (d) => d.due, h: (d) => inr(d.due) },
      { k: 's', t: 'Status', v: dueState, x: dueState },
      { k: 'x', t: '', x: (d) => d.got, xt: 'Collected' },
    ],
    s.tab === 'Pending' ? wait : s.tab === 'Collected' ? done : base,
    s.q || s.area
      ? { empty: 'No match found', hint: 'Try another name or area.' }
      : {
          empty: s.tab === 'Pending' ? 'All dues collected' : 'No collections yet',
          hint:
            s.tab === 'Pending' ? 'Nothing is pending for today.' : 'Collected entries will show here.',
        },
  );
};
