// Photographs: search and filter, a grid with bulk actions, and the editor (Editor.tsx) for one photograph.
import * as React from 'react';
import { Eye, EyeOff, Search, Star, StarOff, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useDash } from './context';
import { deletable, label, yearOf, type Patch, type Row } from './model';
import { ConnectNotice, CoverMark, FeaturedMark, PageHeader, StateLabel } from './parts';

type Status = 'all' | 'site' | 'hidden' | 'featured' | 'staged';
const STATUS: [Status, string][] = [
  ['all', 'All photographs'],
  ['site', 'On the site'],
  ['hidden', 'Hidden'],
  ['featured', 'Featured'],
  ['staged', 'Staged'],
];

const matches: Record<Status, (r: Row) => boolean> = {
  all: () => true,
  site: (r) => !r.photo.hidden,
  hidden: (r) => r.photo.hidden,
  featured: (r) => r.photo.featured,
  staged: (r) => Boolean(r.state),
};

function Filter({ value, onChange, all, options, className }: { value: string; onChange: (v: string) => void; all: string; options: [string, string][]; className?: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size="sm" className={cn('w-full sm:w-auto', className)} aria-label={all}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{all}</SelectItem>
        {options.map(([v, text]) => (
          <SelectItem key={v} value={v}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Photographs() {
  const { rows, stage, edit, conn } = useDash();
  const [query, setQuery] = React.useState('');
  const [camera, setCamera] = React.useState('all');
  const [year, setYear] = React.useState('all');
  const [status, setStatus] = React.useState<Status>('all');
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const cameras = React.useMemo(() => [...new Set(rows.map((r) => r.photo.camera).filter((c): c is string => Boolean(c)))].sort(), [rows]);
  const years = React.useMemo(() => [...new Set(rows.map((r) => yearOf(r.photo.taken)).filter((y): y is number => y !== undefined))].sort((a, b) => b - a), [rows]);

  const shown = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        matches[status](r) &&
        (camera === 'all' || r.photo.camera === camera) &&
        (year === 'all' || String(yearOf(r.photo.taken)) === year) &&
        (!q || [r.photo.title, r.photo.file, r.photo.camera, r.photo.place].some((t) => t?.toLowerCase().includes(q))),
    );
  }, [rows, query, camera, year, status]);

  const chosen = React.useMemo(() => shown.filter((r) => selected.has(r.photo.id)), [shown, selected]);
  const ids = chosen.map((r) => r.photo.id);
  const canDelete = chosen.length > 0 && chosen.every((r) => deletable(r.photo));
  const any = chosen.length > 0;

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const apply = (patch: Patch) => stage({ type: 'patch', ids, patch });

  return (
    <>
      <PageHeader title="Photographs" description="Search, edit, hide or feature photographs. Changes are staged until you publish them." />
      <ConnectNotice />

      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="h-8 w-full sm:w-64">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, file, camera, place" aria-label="Search photographs" />
        </InputGroup>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Filter value={camera} onChange={setCamera} all="All cameras" className="col-span-2 sm:col-span-1" options={cameras.map((c) => [c, c])} />
          <Filter value={year} onChange={setYear} all="All years" options={years.map((y) => [String(y), String(y)])} />
          <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
            <SelectTrigger size="sm" className="w-full sm:w-auto" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS.map(([v, text]) => (
                <SelectItem key={v} value={v}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="w-full text-sm text-muted-foreground tabular-nums sm:ml-auto sm:w-auto" aria-live="polite">
          {shown.length === rows.length ? `${shown.length} photographs` : `${shown.length} of ${rows.length} photographs`}
        </p>
      </div>

      {shown.length === 0 ? (
        <Empty className="mt-6 rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyTitle>No photographs match</EmptyTitle>
            <EmptyDescription>Try a different search or clear a filter.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((r) => {
            const on = selected.has(r.photo.id);
            return (
              <li key={r.photo.id} className="group relative">
                <button
                  type="button"
                  onClick={() => edit(r.photo.id, shown.map((x) => x.photo.id))}
                  aria-label={`Edit ${label(r.photo)}`}
                  className="block w-full overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <img
                    src={r.photo.thumb}
                    alt=""
                    width={r.photo.width}
                    height={r.photo.height}
                    loading="lazy"
                    className={cn('aspect-square w-full object-cover transition-opacity', (r.photo.hidden || r.state === 'deleting') && 'opacity-50')}
                  />
                </button>
                <Checkbox
                  checked={on}
                  onCheckedChange={(v) => toggle(r.photo.id, v === true)}
                  aria-label={`Select ${label(r.photo)}`}
                  className={cn(
                    'absolute top-2 left-2 size-5 bg-background shadow-xs transition-opacity pointer-coarse:opacity-100',
                    any ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 group-focus-within:opacity-100',
                  )}
                />
                <span className="pointer-events-none absolute top-2 right-2 flex gap-1">
                  {r.photo.cover && <CoverMark />}
                  {r.photo.featured && <FeaturedMark />}
                </span>
                <StateLabel row={r} className="pointer-events-none absolute bottom-2 left-2" />
              </li>
            );
          })}
        </ul>
      )}

      {any && (
        <div className="sticky bottom-4 z-10 mt-6 flex flex-col gap-2 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm tabular-nums">{chosen.length} selected</span>
            <Button size="sm" variant="outline" disabled={!conn} onClick={() => apply({ featured: true })}>
              <Star /> Feature
            </Button>
            <Button size="sm" variant="outline" disabled={!conn} onClick={() => apply({ featured: false })}>
              <StarOff /> Unfeature
            </Button>
            <Button size="sm" variant="outline" disabled={!conn} onClick={() => apply({ hidden: true })}>
              <EyeOff /> Hide
            </Button>
            <Button size="sm" variant="outline" disabled={!conn} onClick={() => apply({ hidden: false })}>
              <Eye /> Show
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={!conn || !canDelete}
              onClick={() => {
                stage({ type: 'remove', ids });
                setSelected(new Set());
              }}
            >
              <Trash2 /> Delete
            </Button>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setSelected(new Set())}>
              <X /> Clear
            </Button>
          </div>
          {chosen.some((r) => !deletable(r.photo)) && (
            <p className="text-xs text-muted-foreground">
              Delete is off because iCloud photographs are copied back by the hourly sync. Hide them to take them off the site.
            </p>
          )}
        </div>
      )}
    </>
  );
}
