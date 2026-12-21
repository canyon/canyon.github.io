// Small pieces shared by the views.
import { EyeOff, House, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useDash } from './context';
import type { Row, State } from './model';

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-6">
      <div className="min-w-0">
        <h1 className="text-xl font-medium tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

const NAMES: Record<State, string> = { new: 'New', edited: 'Edited', hidden: 'Hidden', deleting: 'Deleting' };

/** A quiet label for what is staged on a photograph; one already hidden on the site says so without the dot. */
export function StateLabel({ row, className }: { row: Row; className?: string }) {
  const hiddenNow = !row.state && row.photo.hidden;
  if (!row.state && !hiddenNow) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md bg-background/90 px-1.5 py-0.5 text-xs text-foreground',
        row.state === 'deleting' && 'text-destructive',
        className,
      )}
    >
      {row.state ? (
        <span aria-hidden className={cn('size-1.5 rounded-full', row.state === 'deleting' ? 'bg-destructive' : 'bg-signal')} />
      ) : (
        <EyeOff className="size-3 text-muted-foreground" aria-hidden />
      )}
      {row.state ? NAMES[row.state] : 'Hidden'}
    </span>
  );
}

export const CoverMark = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex rounded-md bg-background/90 p-1', className)} title="Cover of the home page">
    <House className="size-3 text-muted-foreground" aria-label="Cover of the home page" />
  </span>
);

export const FeaturedMark = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex rounded-md bg-background/90 p-1', className)} title="Featured on the home page">
    <Star className="size-3 text-muted-foreground" aria-label="Featured" />
  </span>
);

/** Shown above views that write while GitHub is not connected. */
export function ConnectNotice() {
  const { auth, go } = useDash();
  if (auth.status !== 'out') return null;
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground">Connect GitHub to publish.</span> You can browse everything; changes and publishing need a token.
      </p>
      <Button size="sm" variant="outline" onClick={() => go('settings')}>
        Connect GitHub
      </Button>
    </div>
  );
}

/** A status dot for a workflow run: the pulse is only for a run that is live. */
export function RunDot({ status, conclusion }: { status: string; conclusion: string | null }) {
  const live = status !== 'completed';
  const color = live ? 'bg-signal' : conclusion === 'success' ? 'bg-positive' : conclusion === 'failure' || conclusion === 'timed_out' ? 'bg-destructive' : 'bg-faint';
  const text = live ? (status === 'in_progress' ? 'In progress' : 'Queued') : (conclusion ?? status).replace('_', ' ');
  return (
    <span className="relative flex size-2 shrink-0" role="img" aria-label={text} title={text}>
      {live && <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />}
      <span className={cn('relative size-2 rounded-full', color)} />
    </span>
  );
}
