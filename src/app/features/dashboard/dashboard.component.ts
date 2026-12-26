import { AfterViewInit, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  AREAS,
  DAY,
  NOW,
  R,
  activateScreen,
  alternateAvatar,
  chartMode,
  chartTable,
  chits,
  cust,
  customerInitials,
  customers,
  date,
  dayAt,
  dm,
  dues,
  inr,
  late,
  left,
  loans,
  log,
  plural,
  sameDay,
  short,
  st,
  status,
  sum,
  table,
  time,
  today,
} from '../../shared/workspace';

@Component({
  selector: 'finplus-dashboard',
  styleUrl: './dashboard.component.css',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements AfterViewInit {
  readonly money = inr;
  readonly shortMoney = short;
  readonly date = dm;
  readonly todayLabel = NOW.toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  get totals() {
    return today();
  }
  get pendingLabel() {
    const n = today().wait;
    return n ? plural(n, 'entry').replace('entrys', 'entries') + ' pending' : 'all collected';
  }
  get days() {
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = dayAt(i - 6);
      const amount = sum(
        log.filter((p) => sameDay(p.at, day)),
        (p) => p.amt,
      );
      return {
        label: i === 6 ? 'Today' : day.toLocaleDateString('en-IN', { weekday: 'short' }),
        date: dm(day),
        amount,
        tip: date(day) + '\n' + inr(amount),
      };
    });
    const top = Math.max(1, ...days.map((d) => d.amount));
    return days.map((d) => ({ ...d, height: (d.amount / top) * 66 + '%' }));
  }
  get daysLabel() {
    return (
      'Collection in the last 7 days: ' + this.days.map((d) => d.date + ' ' + inr(d.amount)).join(', ')
    );
  }
  get kpis() {
    const open = loans.filter((l) => left(l) > 0),
      overdue = loans.filter((l) => status(l) === 'Overdue');
    return [
      {
        icon: 'hand-coins',
        name: 'Loan outstanding',
        value: sum(open, left),
        hint: plural(open.length, 'open loan'),
        tone: '',
      },
      {
        icon: 'layers',
        name: 'Chit collected this month',
        value: sum(chits, (c) => c.members.filter((m) => m.paid).length * c.inst),
        hint: 'of ' + inr(sum(chits, (c) => c.value)) + ' in ' + chits.length + ' groups',
        tone: 'navy',
      },
      {
        icon: 'triangle-alert',
        name: 'Overdue',
        value: sum(overdue, late),
        hint: plural(overdue.length, 'loan') + ', 3 or more instalments late',
        tone: 'bad',
      },
      {
        icon: 'users',
        name: 'Customers',
        value: customers.length,
        hint: 'in ' + AREAS.length + ' areas',
        tone: 'sky',
      },
    ];
  }
  get pending() {
    return dues.filter((d) => d.got < d.due).slice(0, 5);
  }
  get auctions() {
    return [...chits].sort((a, b) => +a.auction - +b.auction).slice(0, 3);
  }
  get overdue() {
    return loans
      .filter((l) => status(l) === 'Overdue')
      .sort((a, b) => late(b) - late(a))
      .slice(0, 3);
  }
  readonly outstanding = late;
  readonly customer = cust;
  initials(id: string) {
    return cust(id)
      .name.split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2);
  }
  avatarAlt(id: string) {
    return +id.slice(1) % 2 === 0;
  }
  until(date: Date) {
    return plural(Math.round((+date - +dayAt(0)) / DAY), 'day');
  }
  get period() {
    return chartMode;
  }
  get showTable() {
    return chartTable;
  }
  get chart() {
    const week = (t: string) =>
        sum(
          log.filter((p) => p.type === t),
          (p) => p.amt,
        ),
      L = week('Loan'),
      C = week('Chit');
    const cT = sum(chits, (c) => c.value),
      cG = sum(chits, (c) => c.members.filter((m) => m.paid).length * c.inst);
    const f = [0.72, 0.8, 0.77, 0.88, 0.84, 0.95, 0.91, 1.02, 0.97, 1.08, 1.04];
    const rows =
      chartMode === 'Weekly'
        ? Array.from({ length: 8 }, (_, i) =>
            i === 7
              ? { n: 'Now', full: 'Last 7 days', a: L, b: C }
              : {
                  n: dm(dayAt((i - 7) * 7)),
                  full: '7 days to ' + dm(dayAt((i - 7) * 7)),
                  a: L * f[i + 3],
                  b: C * f[(i * 3 + 2) % 11],
                },
          )
        : Array.from({ length: 12 }, (_, i) => {
            const d = new Date(NOW.getFullYear(), NOW.getMonth() - 11 + i, 1),
              k = i === 11 ? 3.9 : 4.2 * f[i],
              m = d.toLocaleDateString('en-IN', { month: 'short' }).slice(0, 3);
            return {
              n: m,
              full: m + ' ' + d.getFullYear() + (i === 11 ? ' so far' : ''),
              a: L * k,
              b: i === 11 ? cG : cT * Math.min(0.98, f[(i * 4 + 1) % 11]),
            };
          });

    const hi = Math.max(...rows.flatMap((r) => [r.a, r.b])),
      p = 10 ** Math.floor(Math.log10(hi / 5));
    const step = [1, 2, 5, 10].map((x) => x * p).find((x) => x * 5 >= hi) || 1;
    const count = Math.ceil(hi / step);
    return {
      rows,
      top: count * step,
      lines: Array.from({ length: count + 1 }, (_, i) => ({
        value: i * step,
        height: (i / count) * 100 + '%',
      })),
    };
  }
  readonly person = cust;
  readonly avatar = customerInitials;
  readonly isAlternate = alternateAvatar;

  readonly state = st('recent');

  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  ngAfterViewInit(): void {
    const path = this.route.snapshot.pathFromRoot
      .flatMap((route) => route.url.map((segment) => segment.path))
      .join('/');
    activateScreen(path, () => this.changeDetector.detectChanges());
  }
}

R.recent = () =>
  table(
    'recent',
    [
      { k: 'c', t: 'Customer', v: (p) => cust(p.cust).name },
      { k: 't', t: 'Type', v: (p) => p.type, x: (p) => p.type },
      { k: 'r', t: 'Ref', h: (p) => p.ref, x: (p) => p.ref },
      { k: 'm', t: 'Mode', v: (p) => p.mode, h: (p) => p.mode },
      {
        k: 'd',
        t: 'Time',
        v: (p) => +p.at,
        nw: 1,
        h: (p) => (sameDay(p.at, NOW) ? 'Today' : dm(p.at)) + ', ' + time(p.at),
      },
      { k: 'a', t: 'Amount', r: 1, v: (p) => p.amt },
    ],
    [...log].sort((a, b) => +b.at - +a.at).slice(0, 30),
    { size: 6 },
  );
