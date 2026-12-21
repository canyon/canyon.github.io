// Sync and deploy: start the iCloud copy or a rebuild, follow the workflow runs, and the notes on how photographs arrive.
import { ExternalLink, Hammer, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { useDash } from './context';
import { relativeTime } from './model';
import { ConnectNotice, PageHeader, RunDot } from './parts';

const NOTES = [
  'The iCloud sync copies the photographs of the link in the ICLOUD_ALBUM secret. It also runs by itself every hour.',
  'Each iCloud link is copied once, into a folder of its own under photos/icloud, so a new link adds to what the site shows. Apple ends a link after 30 days; its photographs stay.',
  'A shared album with Public Website on works as well: with its link in the secret, the site follows the album, adding what is posted and dropping what is taken out. The comment written when posting becomes the title.',
  'Every copy is saved without its metadata, so the GPS position iCloud keeps in the file never reaches the public repository. A caption added in Photos becomes the title; date, camera, lens and exposure come from the file. Videos are skipped.',
  'An iCloud photograph can only be hidden here, not deleted: the sync would copy it back. Take it out of the album to remove it for good.',
  'A file added from this dashboard is saved as JPEG without metadata too. A file uploaded on GitHub stays as it is, so remove its GPS position first: the repository is public.',
  'The sample photographs stop showing once the first photograph of yours is in.',
];

export function Sync() {
  const { conn, runs, start, refreshRuns, following } = useDash();
  const enabled = Boolean(conn);
  const waiting = following && !runs?.some((r) => r.head_sha === following);

  return (
    <>
      <PageHeader title="Sync and deploy" description="Copy photographs from iCloud and rebuild the site." />
      <ConnectNotice />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="gap-3 p-5 shadow-none">
          <h2 className="text-base font-medium">iCloud sync</h2>
          <p className="text-sm text-muted-foreground">Copies new photographs from the iCloud link or shared album into the repository.</p>
          <div>
            <Button variant="outline" disabled={!enabled} onClick={() => start('icloud.yml')}>
              <RefreshCw /> Run iCloud sync now
            </Button>
          </div>
        </Card>
        <Card className="gap-3 p-5 shadow-none">
          <h2 className="text-base font-medium">Rebuild the site</h2>
          <p className="text-sm text-muted-foreground">Publishing a change rebuilds the site by itself. Rebuild it by hand if a run failed.</p>
          <div>
            <Button variant="outline" disabled={!enabled} onClick={() => start('deploy.yml')}>
              <Hammer /> Rebuild the site
            </Button>
          </div>
        </Card>
      </div>

      <section className="mt-8" aria-labelledby="runs">
        <div className="flex items-center justify-between pb-4">
          <h2 id="runs" className="text-base font-medium">
            Recent runs
          </h2>
          <Button size="sm" variant="ghost" disabled={!enabled} onClick={() => void refreshRuns()}>
            <RefreshCw /> Refresh
          </Button>
        </div>
        {waiting && <p className="pb-3 font-mono text-xs text-muted-foreground">Waiting for the run of commit {following.slice(0, 7)}</p>}
        {!conn ? (
          <Empty className="rounded-xl border border-dashed">
            <EmptyHeader>
              <EmptyTitle>Connect GitHub to see runs</EmptyTitle>
              <EmptyDescription>Workflow runs are read from the repository with your token.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : !runs ? (
          <div className="grid gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : runs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No runs yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {runs.map((r) => (
              <li key={r.id}>
                <a
                  href={r.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-4 py-3 outline-none transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                  <RunDot status={r.status} conclusion={r.conclusion} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{r.name}</span>
                    <span className="block truncate font-mono text-xs text-muted-foreground">
                      {r.head_branch} · {r.event} · {r.head_sha.slice(0, 7)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{relativeTime(r.created_at)}</span>
                  <ExternalLink className="size-4 shrink-0 text-faint" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8" aria-labelledby="notes">
        <h2 id="notes" className="pb-4 text-base font-medium">
          How photographs arrive
        </h2>
        <ol className="grid max-w-prose list-decimal gap-3 pl-5 text-sm text-muted-foreground marker:font-mono marker:text-faint">
          {NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ol>
      </section>
    </>
  );
}
