// The live picture of the CI crash: rerun the test `runs` times and watch one run in `runs` crash, then rerun with
// the fix in and watch none do. Before it is hydrated the board shows the result of one finished batch.
import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface Props {
  runs: number;
  /** What the fix achieved, said after a clean batch. */
  after: string;
}

type Phase = 'before' | 'after';
const BATCH_MS = 1600;

export default function RerunBoard({ runs, after }: Props) {
  const [phase, setPhase] = useState<Phase>('before');
  const [done, setDone] = useState(runs);
  const [crash, setCrash] = useState(Math.floor(runs * 0.68));
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const rerun = (p: Phase) => {
    cancelAnimationFrame(frame.current);
    const at = p === 'before' ? Math.floor(Math.random() * runs) : -1;
    setCrash(at);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return setDone(runs);
    const start = performance.now();
    const step = (now: number) => {
      const n = Math.min(runs, Math.floor(((now - start) / BATCH_MS) * runs));
      setDone(n);
      if (n < runs) frame.current = requestAnimationFrame(step);
    };
    setDone(0);
    frame.current = requestAnimationFrame(step);
  };

  const finished = done === runs;
  const crashed = crash >= 0 && crash < done;
  const status = !finished
    ? `Run ${done} of ${runs}${crashed ? `, run ${crash + 1} crashed` : ''}`
    : crash >= 0
      ? `${runs - 1} passed, 1 crashed: run ${crash + 1}`
      : `${runs} of ${runs} passed. ${after}`;

  return (
    <div className="flex flex-col gap-4">
      <div
        className="grid grid-cols-[repeat(25,minmax(0,1fr))] gap-[3px] sm:gap-1"
        role="img"
        aria-label={`${runs} test runs: ${status}`}
      >
        {Array.from({ length: runs }, (_, i) => (
          <span
            key={i}
            className={
              'aspect-square rounded-[2px] transition-colors duration-150 ' +
              (i >= done ? 'bg-muted' : i === crash ? 'bg-signal' : 'bg-chart-4/70')
            }
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {status}
        </p>
        <div className="flex items-center gap-2">
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            spacing={0}
            value={phase}
            onValueChange={(v) => {
              if (!v) return;
              setPhase(v as Phase);
              rerun(v as Phase);
            }}
            aria-label="Code under test"
          >
            <ToggleGroupItem value="before">Before the fix</ToggleGroupItem>
            <ToggleGroupItem value="after">After</ToggleGroupItem>
          </ToggleGroup>
          <Button size="sm" onClick={() => rerun(phase)}>
            <Play strokeWidth={1.5} />
            Rerun {runs}×
          </Button>
        </div>
      </div>
    </div>
  );
}
