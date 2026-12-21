// Add photographs: drop files to stage them (encoded here, without metadata), or copy them from iCloud.
import * as React from 'react';
import { toast } from 'sonner';
import { ImagePlus, MapPinOff, RefreshCw, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { useDash } from './context';
import { formatDate, type Row } from './model';
import { ConnectNotice, PageHeader } from './parts';
import { prepare, rejection } from './upload';

function Staged({ row }: { row: Row }) {
  const { stage, staged } = useDash();
  const { photo, upload } = row;
  const id = photo.id;
  const raw = staged.patches[id];
  return (
    <Card className="flex-row gap-4 p-4 shadow-none">
      <img src={photo.thumb} alt="" className="size-24 shrink-0 rounded-lg bg-muted object-cover sm:size-28" />
      <div className="grid min-w-0 flex-1 content-start gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-mono text-xs text-muted-foreground">{photo.file}</p>
            <p className="mt-0.5 truncate text-sm tabular-nums">{[photo.taken ? formatDate(photo.taken) : 'No date', photo.camera].filter(Boolean).join(', ')}</p>
            {photo.settings && <p className="truncate font-mono text-xs text-faint tabular-nums">{photo.settings}</p>}
          </div>
          <Button size="icon-sm" variant="ghost" aria-label={`Remove ${photo.file}`} onClick={() => stage({ type: 'remove', ids: [id] })}>
            <X />
          </Button>
        </div>
        {upload?.gps && (
          <Badge variant="secondary" className="w-fit gap-1 font-normal">
            <MapPinOff /> Location removed
          </Badge>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <Input aria-label="Title" placeholder="Title" value={raw?.title ?? photo.title ?? ''} onChange={(e) => stage({ type: 'patch', ids: [id], patch: { title: e.target.value } })} />
          <Input aria-label="Place" placeholder="Place, for example Banff, Canada" value={raw?.place ?? photo.place ?? ''} onChange={(e) => stage({ type: 'patch', ids: [id], patch: { place: e.target.value } })} />
        </div>
      </div>
    </Card>
  );
}

export function Add() {
  const { rows, stage, conn, start, repository } = useDash();
  const [over, setOver] = React.useState(false);
  const [busy, setBusy] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const added = rows.filter((r) => r.upload);
  const enabled = Boolean(conn);

  async function take(files: File[]) {
    if (!enabled) return toast.error('Connect GitHub to add photographs');
    for (const file of files) {
      const why = rejection(file);
      if (why) {
        toast.error(why);
        continue;
      }
      setBusy((n) => n + 1);
      try {
        stage({ type: 'add', uploads: [await prepare(file)] });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : `${file.name} could not be added`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => e.currentTarget.contains(e.relatedTarget as Node) || setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void take([...e.dataTransfer.files]);
      }}
    >
      <PageHeader title="Add photographs" description="Photographs are saved as JPEG without their metadata, so a GPS position never reaches the public repository." />
      <ConnectNotice />

      <div
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-input px-6 py-12 text-center transition-colors',
          over && 'border-signal bg-muted',
          !enabled && 'opacity-60',
        )}
      >
        {busy ? <Spinner className="size-5" /> : <ImagePlus className="size-5 text-muted-foreground" />}
        <div>
          <p className="text-sm font-medium">{busy ? 'Preparing photographs' : 'Drop photographs here'}</p>
          <p className="mt-1 text-sm text-muted-foreground">JPEG, PNG, WebP or AVIF. The long edge is limited to 4096 px.</p>
        </div>
        <Button variant="outline" disabled={!enabled} onClick={() => input.current?.click()}>
          Choose files
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,.heic,.heif"
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose photographs"
          onChange={(e) => {
            void take([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
      </div>

      {added.length > 0 && (
        <section className="mt-8" aria-labelledby="staged-heading">
          <h2 id="staged-heading" className="pb-4 text-base font-medium">
            Staged <span className="font-mono text-muted-foreground tabular-nums">{added.length}</span>
          </h2>
          <ul className="grid gap-3 xl:grid-cols-2">
            {added.map((r) => (
              <li key={r.photo.id}>
                <Staged row={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Card className="mt-8 gap-3 p-5 shadow-none">
        <h2 className="text-base font-medium">From iCloud</h2>
        <ol className="grid max-w-prose list-decimal gap-1.5 pl-5 text-sm text-muted-foreground marker:font-mono marker:text-faint">
          <li>In Photos, on an iPhone or a Mac, select the photographs, then choose Share and Copy iCloud Link.</li>
          <li>
            Paste the link into the{' '}
            <a className="text-foreground underline underline-offset-4" href={`https://github.com/${repository}/settings/secrets/actions/ICLOUD_ALBUM`} target="_blank" rel="noreferrer">
              ICLOUD_ALBUM secret
            </a>
            .
          </li>
          <li>Run the sync below. It also runs on its own every hour.</li>
        </ol>
        <div>
          <Button variant="outline" disabled={!enabled} onClick={() => start('icloud.yml')}>
            <RefreshCw /> Run iCloud sync now
          </Button>
        </div>
      </Card>
    </div>
  );
}
