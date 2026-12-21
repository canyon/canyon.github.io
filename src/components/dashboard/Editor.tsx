// The editor for one photograph: a Sheet on the right. Changes are staged as they are made; Esc closes it and the
// arrow keys move to the previous or next photograph.
import { ChevronLeft, ChevronRight, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { useDash } from './context';
import { deletable, formatDate, label, type Patch, type Row } from './model';
import { StateLabel } from './parts';

const SOURCE = { file: 'File in the repository', icloud: 'iCloud', upload: 'Added in the dashboard' } as const;

function Fact({ term, children, mono }: { term: string; children?: React.ReactNode; mono?: boolean }) {
  if (!children) return null;
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-2">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className={mono ? 'font-mono text-xs leading-5 break-all tabular-nums' : 'tabular-nums'}>{children}</dd>
    </div>
  );
}

function Body({ row, index, ids }: { row: Row; index: number; ids: string[] }) {
  const { staged, stage, edit, conn } = useDash();
  const { photo, base } = row;
  const raw = staged.patches[base.id];
  const canEdit = Boolean(conn);
  const patch = (p: Patch) => stage({ type: 'patch', ids: [base.id], patch: p });
  // The field shows what an edit set; with none, it is empty and the placeholder shows the original.
  const title = raw?.title ?? (base.title !== base.original.title ? (base.title ?? '') : '');
  const place = raw?.place ?? (base.place !== base.original.place ? (base.place ?? '') : '');
  const edited = row.state === 'edited' || row.state === 'hidden' || row.state === 'deleting';
  const step = (by: number) => ids[index + by] && edit(ids[index + by], ids);

  return (
    <>
      <SheetHeader className="pr-14">
        <SheetTitle className="truncate text-base font-medium">{label(photo)}</SheetTitle>
        <SheetDescription className="truncate font-mono text-xs">{base.file}</SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4 [&>*]:shrink-0">
        <div className="relative overflow-hidden rounded-xl bg-muted">
          <img src={photo.src} alt={label(photo)} width={photo.width} height={photo.height} className="mx-auto max-h-[44vh] w-full object-contain" />
          <StateLabel row={row} className="absolute bottom-2 left-2" />
        </div>
        <div className="-mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <Button size="sm" variant="ghost" disabled={index <= 0} onClick={() => step(-1)}>
            <ChevronLeft /> Previous
          </Button>
          <span className="font-mono text-xs tabular-nums">
            {index + 1} of {ids.length}
          </span>
          <Button size="sm" variant="ghost" disabled={index >= ids.length - 1} onClick={() => step(1)}>
            Next <ChevronRight />
          </Button>
        </div>

        {!canEdit && <p className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground">Connect GitHub to edit and publish changes.</p>}

        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="edit-title">Title</Label>
            <Input id="edit-title" value={title} disabled={!canEdit} placeholder={base.original.title ?? 'No title'} onChange={(e) => patch({ title: e.target.value })} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="edit-place">Place</Label>
            <Input id="edit-place" value={place} disabled={!canEdit} placeholder={base.original.place ?? 'For example Banff, Canada'} onChange={(e) => patch({ place: e.target.value })} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="edit-featured">Featured</Label>
              <p className="text-sm text-muted-foreground">Shown first on the home page</p>
            </div>
            <Switch id="edit-featured" checked={photo.featured} disabled={!canEdit} onCheckedChange={(v) => patch({ featured: v })} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="edit-cover">Cover of the home page</Label>
              <p className="text-sm text-muted-foreground">The big photograph; only one at a time</p>
            </div>
            <Switch id="edit-cover" checked={photo.cover} disabled={!canEdit} onCheckedChange={(v) => patch({ cover: v })} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="edit-hidden">Hidden</Label>
              <p className="text-sm text-muted-foreground">Kept off the site</p>
            </div>
            <Switch id="edit-hidden" checked={photo.hidden} disabled={!canEdit} onCheckedChange={(v) => patch({ hidden: v })} />
          </div>
        </div>

        <dl className="divide-y divide-border border-y border-border text-sm">
          <Fact term="Taken">{photo.taken && formatDate(photo.taken)}</Fact>
          <Fact term="Camera">{photo.camera}</Fact>
          <Fact term="Lens">{photo.lens}</Fact>
          <Fact term="Settings">{photo.settings}</Fact>
          <Fact term="Size" mono>{`${photo.width} × ${photo.height} px`}</Fact>
          <Fact term="Path" mono>{`photos/${photo.id}`}</Fact>
          <Fact term="Source">{SOURCE[photo.source]}</Fact>
        </dl>
      </div>

      <SheetFooter className="flex-row items-center border-t border-border">
        {deletable(base) ? (
          <Button
            variant="destructive"
            disabled={!canEdit || row.state === 'deleting'}
            onClick={() => {
              stage({ type: 'remove', ids: [base.id] });
              if (row.upload) edit(ids[index + 1] ?? ids[index - 1] ?? null, ids.filter((i) => i !== base.id));
            }}
          >
            <Trash2 /> Delete
          </Button>
        ) : (
          <p className="max-w-[16rem] text-xs text-muted-foreground">iCloud photographs can only be hidden: the hourly sync copies a deleted one back.</p>
        )}
        <div className="ml-auto flex gap-2">
          {edited && !row.upload && (
            <Button variant="outline" onClick={() => stage({ type: 'revert', ids: [base.id] })}>
              <Undo2 /> Revert
            </Button>
          )}
          <Button variant="outline" onClick={() => edit(null)}>
            Done
          </Button>
        </div>
      </SheetFooter>
    </>
  );
}

export function Editor() {
  const { editor, rows, edit } = useDash();
  const row = editor && rows.find((r) => r.photo.id === editor.id);
  const ids = editor ? editor.ids.filter((id) => rows.some((r) => r.photo.id === id)) : [];

  return (
    <Sheet open={Boolean(row)} onOpenChange={(open) => !open && edit(null)}>
      <SheetContent
        className="data-[side=right]:sm:max-w-[480px]"
        onOpenAutoFocus={(e) => {
          e.preventDefault(); // the first control would show a focus ring before anything was pressed
          e.currentTarget instanceof HTMLElement && e.currentTarget.focus();
        }}
        onKeyDown={(e) => {
          const typing = e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
          if (typing || !editor || e.metaKey || e.ctrlKey || e.altKey) return;
          const at = ids.indexOf(editor.id);
          const next = e.key === 'ArrowLeft' ? ids[at - 1] : e.key === 'ArrowRight' ? ids[at + 1] : undefined;
          if (next) edit(next, ids);
        }}
      >
        {row && <Body row={row} index={ids.indexOf(row.photo.id)} ids={ids} />}
      </SheetContent>
    </Sheet>
  );
}
