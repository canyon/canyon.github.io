// Overview: four numbers, the photographs taken per month, the cameras used, and the newest photographs.
import * as React from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { useDash } from './context';
import { formatDate, label, yearOf, type LibraryPhoto } from './model';
import { PageHeader, StateLabel } from './parts';

const number = new Intl.NumberFormat('en');
const month = new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const monthFull = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });

type Range = '12' | '36' | 'all';

/** Photographs taken per month, every month from the start of the range to now, empty ones included. */
function perMonth(photos: LibraryPhoto[], range: Range, now: Date) {
  const key = (y: number, m: number) => y * 12 + m;
  const counts = new Map<number, number>();
  for (const p of photos) {
    if (!p.taken) continue;
    const d = new Date(p.taken);
    const k = key(d.getUTCFullYear(), d.getUTCMonth());
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const last = key(now.getFullYear(), now.getMonth());
  const earliest = counts.size ? Math.min(...counts.keys()) : last;
  const first = range === 'all' ? Math.min(earliest, last - 11) : last - Number(range) + 1;
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const k = first + i;
    const at = new Date(Date.UTC(Math.floor(k / 12), k % 12, 1));
    return { label: month.format(at), full: monthFull.format(at), count: counts.get(k) ?? 0 };
  });
}

function Stat({ title, value, note, positive }: { title: string; value: string; note: string; positive?: boolean }) {
  return (
    <Card className="gap-1 p-5 shadow-none">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="font-mono text-3xl font-medium tracking-tight tabular-nums">{value}</p>
      <p className={cn('text-sm tabular-nums', positive ? 'text-positive' : 'text-faint')}>{note}</p>
    </Card>
  );
}

const config = { count: { label: 'Photographs', color: 'var(--chart-1)' } } satisfies ChartConfig;

export function Overview() {
  const { rows, go, edit } = useDash();
  const [range, setRange] = React.useState<Range>('12');
  const now = React.useMemo(() => new Date(), []);

  const photos = React.useMemo(() => rows.filter((r) => r.state !== 'deleting').map((r) => r.photo), [rows]);
  const stats = React.useMemo(() => {
    const onSite = photos.filter((p) => !p.hidden).length;
    const thisYear = photos.filter((p) => yearOf(p.taken) === now.getFullYear()).length;
    const lastYear = photos.filter((p) => yearOf(p.taken) === now.getFullYear() - 1).length;
    const cameras = new Map<string, number>();
    for (const p of photos) if (p.camera) cameras.set(p.camera, (cameras.get(p.camera) ?? 0) + 1);
    const ranked = [...cameras].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return { onSite, thisYear, lastYear, ranked, featured: photos.filter((p) => p.featured && !p.hidden).length };
  }, [photos, now]);
  const series = React.useMemo(() => perMonth(photos, range, now), [photos, range, now]);
  const recent = React.useMemo(
    () => rows.filter((r) => r.state !== 'deleting').sort((a, b) => (b.photo.taken ?? '').localeCompare(a.photo.taken ?? '')).slice(0, 8),
    [rows],
  );

  if (!rows.length) {
    return (
      <>
        <PageHeader title="Overview" />
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyTitle>No photographs yet</EmptyTitle>
            <EmptyDescription>The site shows its sample photographs until the first one of yours is in.</EmptyDescription>
          </EmptyHeader>
          <Button onClick={() => go('add')}>
            <Plus /> Add photographs
          </Button>
        </Empty>
      </>
    );
  }

  const delta = stats.thisYear - stats.lastYear;
  const top = stats.ranked[0];
  const peak = Math.max(1, ...stats.ranked.slice(0, 6).map(([, n]) => n));
  const hidden = photos.length - stats.onSite;

  return (
    <>
      <PageHeader title="Overview" description="What the site shows now, and what you have added to it." />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat title="Photographs" value={number.format(stats.onSite)} note={`on the site of ${number.format(photos.length)}, ${hidden} hidden`} />
        <Stat
          title="Taken this year"
          value={number.format(stats.thisYear)}
          note={`${delta > 0 ? '+' : ''}${delta} vs ${now.getFullYear() - 1}`}
          positive={delta > 0}
        />
        <Stat title="Cameras" value={number.format(stats.ranked.length)} note={top ? `most used: ${top[0]}` : 'none recorded'} />
        <Stat title="Featured" value={number.format(stats.featured)} note="on the home page" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="gap-0 p-0 shadow-none">
          <CardHeader className="flex flex-wrap items-center justify-between gap-3 p-5 pb-0">
            <div>
              <CardTitle className="text-base font-medium">Photo activity</CardTitle>
              <CardDescription>Photographs taken per month</CardDescription>
            </div>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              spacing={0}
              value={range}
              onValueChange={(v) => v && setRange(v as Range)}
              aria-label="Time range"
            >
              <ToggleGroupItem value="12">12 months</ToggleGroupItem>
              <ToggleGroupItem value="36">3 years</ToggleGroupItem>
              <ToggleGroupItem value="all">All</ToggleGroupItem>
            </ToggleGroup>
          </CardHeader>
          <CardContent className="p-5 pt-4">
            <ChartContainer config={config} className="aspect-auto h-72 w-full">
              <AreaChart data={series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} className="font-mono text-xs" />
                <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} className="font-mono text-xs" />
                <ChartTooltip
                  cursor={{ stroke: 'var(--border)' }}
                  content={<ChartTooltipContent indicator="line" labelFormatter={(_, items) => items[0]?.payload.full} />}
                />
                <Area dataKey="count" type="monotone" stroke="var(--color-count)" strokeWidth={1.5} fill="var(--color-count)" fillOpacity={0.12} isAnimationActive={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="gap-0 p-5 shadow-none">
          <CardTitle className="text-base font-medium">Cameras</CardTitle>
          <CardDescription>Photographs per camera</CardDescription>
          <ul className="mt-5 flex flex-col gap-4">
            {stats.ranked.slice(0, 6).map(([name, n]) => (
              <li key={name}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate">{name}</span>
                  <span className="font-mono text-muted-foreground tabular-nums">{n}</span>
                </div>
                <div className="mt-1.5 h-1 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-chart-3" style={{ width: `${(n / peak) * 100}%` }} />
                </div>
              </li>
            ))}
            {!stats.ranked.length && <li className="text-sm text-muted-foreground">No camera is recorded in these photographs.</li>}
          </ul>
          {stats.ranked.length > 6 && <p className="mt-4 text-sm text-faint tabular-nums">and {stats.ranked.length - 6} more</p>}
        </Card>
      </div>

      <section className="mt-8" aria-labelledby="recent">
        <div className="flex items-baseline justify-between pb-4">
          <h2 id="recent" className="text-base font-medium">
            Recent photographs
          </h2>
          <Button variant="ghost" size="sm" onClick={() => go('photographs')}>
            All photographs
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {recent.map((r) => (
            <li key={r.photo.id}>
              <button
                type="button"
                onClick={() => edit(r.photo.id, recent.map((x) => x.photo.id))}
                className="group block w-full rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="relative block overflow-hidden rounded-lg bg-muted">
                  <img
                    src={r.photo.thumb}
                    alt={label(r.photo)}
                    width={r.photo.width}
                    height={r.photo.height}
                    loading="lazy"
                    className={cn('aspect-square w-full object-cover', r.photo.hidden && 'opacity-60')}
                  />
                  <StateLabel row={r} className="absolute bottom-2 left-2" />
                </span>
                <span className="mt-2 block truncate text-sm">{label(r.photo)}</span>
                <span className="block truncate font-mono text-xs text-faint tabular-nums">{formatDate(r.photo.taken)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
