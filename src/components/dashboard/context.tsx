// The dashboard's state in one place: the library, what is staged on top of it, the GitHub connection, publishing
// and the workflow runs. Views read it with useDash().
import * as React from 'react';
import { toast } from 'sonner';
import {
  GitHubError,
  clearToken,
  commitMessage,
  connect,
  dispatch,
  errorText,
  listRuns,
  publish,
  storeToken,
  storedToken,
  type Connection,
  type Progress,
  type Run,
} from '@/lib/github';
import {
  committed,
  emptyStaged,
  rows as deriveRows,
  summarize,
  toChange,
  type LibraryPhoto,
  type Patch,
  type Row,
  type Staged,
  type Summary,
  type Upload,
} from './model';
import { release } from './upload';

export const VIEWS = ['overview', 'photographs', 'add', 'sync', 'settings'] as const;
export type View = (typeof VIEWS)[number];

type Action =
  | { type: 'patch'; ids: string[]; patch: Patch }
  | { type: 'remove'; ids: string[] }
  | { type: 'revert'; ids: string[] }
  | { type: 'add'; uploads: Upload[] }
  | { type: 'reset' };

function reduce(state: Staged, action: Action): Staged {
  switch (action.type) {
    case 'patch': {
      const patches = { ...state.patches };
      for (const id of action.ids) patches[id] = { ...patches[id], ...action.patch };
      return { ...state, patches };
    }
    case 'remove': {
      const gone = new Set(state.uploads.filter((u) => action.ids.includes(u.id)).map((u) => u.id));
      const patches = { ...state.patches };
      const deletes = { ...state.deletes };
      for (const id of action.ids) {
        if (gone.has(id)) delete patches[id];
        else deletes[id] = true;
      }
      return { patches, deletes, uploads: state.uploads.filter((u) => !gone.has(u.id)) };
    }
    case 'revert': {
      const patches = { ...state.patches };
      const deletes = { ...state.deletes };
      for (const id of action.ids) {
        delete patches[id];
        delete deletes[id];
      }
      return { ...state, patches, deletes };
    }
    case 'add':
      return { ...state, uploads: [...action.uploads, ...state.uploads] };
    case 'reset':
      return emptyStaged;
  }
}

type Auth = { status: 'checking' } | { status: 'out'; error?: string } | { status: 'in'; conn: Connection };

interface Dash {
  repository: string;
  rows: Row[];
  summary: Summary;
  staged: Staged;
  stage: React.Dispatch<Action>;
  discard: () => void;
  auth: Auth;
  conn?: Connection;
  signIn: (token: string, remember: boolean) => Promise<boolean>;
  signOut: () => void;
  /** Why publishing is off, if it is. */
  blocked?: string;
  publishing?: Progress;
  publishNow: () => Promise<void>;
  runs: Run[] | undefined;
  refreshRuns: () => Promise<void>;
  start: (workflow: 'icloud.yml' | 'deploy.yml') => Promise<void>;
  /** The commit whose run is being followed. */
  following?: string;
  view: View;
  go: (view: View) => void;
  editor: { id: string; ids: string[] } | null;
  edit: (id: string | null, ids?: string[]) => void;
}

const Context = React.createContext<Dash | null>(null);

export function useDash() {
  const value = React.useContext(Context);
  if (!value) throw new Error('useDash needs a DashProvider');
  return value;
}

const viewFromHash = (): View => {
  const name = location.hash.slice(1) as View;
  return VIEWS.includes(name) ? name : 'overview';
};

const FOLLOW_MS = 3 * 60_000;
const POLL_MS = 10_000;

export function DashProvider({ repository, photos: initial, children }: { repository: string; photos: LibraryPhoto[]; children: React.ReactNode }) {
  const [photos, setPhotos] = React.useState(initial);
  const [staged, stage] = React.useReducer(reduce, emptyStaged);
  const [auth, setAuth] = React.useState<Auth>({ status: 'checking' });
  const [publishing, setPublishing] = React.useState<Progress>();
  const [runs, setRuns] = React.useState<Run[]>();
  const [follow, setFollow] = React.useState<{ sha: string; until: number }>();
  const [view, setView] = React.useState<View>('overview');
  const [editor, setEditor] = React.useState<Dash['editor']>(null);

  const all = React.useMemo(() => deriveRows(photos, staged), [photos, staged]);
  const summary = React.useMemo(() => summarize(all), [all]);
  const conn = auth.status === 'in' ? auth.conn : undefined;

  // The view lives in the URL hash so a reload keeps it.
  React.useEffect(() => {
    const sync = () => setView(viewFromHash());
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const go = React.useCallback((next: View) => {
    location.hash = next;
    setEditor(null);
    window.scrollTo(0, 0);
  }, []);

  const branch = React.useMemo(() => new URLSearchParams(location.search).get('branch'), []);

  const signIn = React.useCallback(
    async (token: string, remember: boolean) => {
      setAuth({ status: 'checking' });
      try {
        const next = await connect(repository, token, branch);
        storeToken(token.trim(), remember);
        setAuth({ status: 'in', conn: next });
        return true;
      } catch (e) {
        clearToken();
        setAuth({ status: 'out', error: errorText(e) });
        toast.error(errorText(e));
        return false;
      }
    },
    [repository, branch],
  );

  React.useEffect(() => {
    const saved = storedToken();
    if (saved) void signIn(saved.token, saved.remember);
    else setAuth({ status: 'out' });
  }, [signIn]);

  const signOut = React.useCallback(() => {
    clearToken();
    setAuth({ status: 'out' });
    setRuns(undefined);
    toast('Disconnected from GitHub');
  }, []);

  // Workflow runs: fetched on connect, then polled only while one is live and the tab is visible.
  const refreshRuns = React.useCallback(async () => {
    if (!conn) return;
    try {
      const next = await listRuns(conn);
      setRuns(next);
      setFollow((f) => (f && (Date.now() > f.until || next.some((r) => r.head_sha === f.sha && r.status === 'completed')) ? undefined : f));
    } catch (e) {
      toast.error(errorText(e));
    }
  }, [conn]);

  React.useEffect(() => void refreshRuns(), [refreshRuns]);
  const live = Boolean(follow) || Boolean(runs?.some((r) => r.status !== 'completed'));
  React.useEffect(() => {
    if (!conn || !live) return;
    const tick = () => document.visibilityState === 'visible' && void refreshRuns();
    const id = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [conn, live, refreshRuns]);

  const start = React.useCallback(
    async (workflow: 'icloud.yml' | 'deploy.yml') => {
      if (!conn) return;
      try {
        await dispatch(conn, workflow);
        toast.success(workflow === 'icloud.yml' ? 'iCloud sync started' : 'Rebuild started');
        setTimeout(() => void refreshRuns(), 3000);
      } catch (e) {
        toast.error(errorText(e));
      }
    },
    [conn, refreshRuns],
  );

  const blocked = conn ? (summary.total === 0 ? 'Nothing staged to publish' : undefined) : 'Connect GitHub to publish';

  const publishNow = React.useCallback(async () => {
    if (!conn || publishing || summary.total === 0) return;
    setPublishing({ done: 0, total: 1 });
    try {
      const { sha, url } = await publish(conn, toChange(all), commitMessage(summary.counts), setPublishing);
      // The page now shows the library as published; the deploy rebuilds the site from the commit.
      setPhotos(committed(all));
      stage({ type: 'reset' });
      setFollow({ sha, until: Date.now() + FOLLOW_MS });
      toast.success(`Published ${summary.total} ${summary.total === 1 ? 'change' : 'changes'}`, {
        description: conn.overridden ? `Committed to ${conn.branch}` : 'The site rebuilds in a minute or two',
        action: { label: 'View commit', onClick: () => window.open(url, '_blank', 'noopener') },
      });
      setTimeout(() => void refreshRuns(), 4000);
    } catch (e) {
      toast.error(e instanceof GitHubError ? e.message : errorText(e));
    } finally {
      setPublishing(undefined);
    }
  }, [conn, publishing, summary, all, refreshRuns]);

  const discard = React.useCallback(() => {
    for (const u of staged.uploads) release(u);
    stage({ type: 'reset' });
  }, [staged.uploads]);

  // A page with staged changes asks before it closes.
  React.useEffect(() => {
    if (!summary.total) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [summary.total]);

  const edit = React.useCallback((id: string | null, ids: string[] = id ? [id] : []) => setEditor(id ? { id, ids } : null), []);

  const value: Dash = {
    repository,
    rows: all,
    summary,
    staged,
    stage,
    discard,
    auth,
    conn,
    signIn,
    signOut,
    blocked,
    publishing,
    publishNow,
    runs,
    refreshRuns,
    start,
    following: follow?.sha,
    view,
    go,
    editor,
    edit,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
