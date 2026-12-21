// Browser-only GitHub client for the dashboard. The repository is the database: the owner pastes a fine-grained
// token, changes are staged in the page and published as ONE commit through the Git Data API, and the deploy
// workflow rebuilds the site from it. Nothing here runs at build time.

const API = 'https://api.github.com';
export const TOKEN_PAGE = 'https://github.com/settings/personal-access-tokens/new';
const STORE = 'dashboard-token';
const EDITS = 'photos/edits.json';
const UPLOADS = 'photos/uploads/photos.json';

export class GitHubError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export interface Edit {
  title?: string;
  place?: string;
  hidden?: true;
  featured?: true;
  cover?: true;
}
/** What to do with one photograph's entry in edits.json: a value sets the key, null removes it. */
export type EditChange = { [K in keyof Edit]?: Edit[K] | null };
export type Tags = Record<string, string | number>;
export interface NewPhoto {
  /** Path under photos/, uploads/<name>.jpg */
  id: string;
  jpeg: Blob;
  tags: Tags;
}
export interface Change {
  edits: Record<string, EditChange>;
  /** Ids (paths under photos/) of files to delete. */
  deleted: string[];
  added: NewPhoto[];
}

export interface Connection {
  token: string;
  repo: string;
  /** The branch commits go to. */
  branch: string;
  defaultBranch: string;
  /** True when ?branch= chose the branch. */
  overridden: boolean;
  login: string;
  avatar: string;
}

export interface Run {
  id: number;
  name: string;
  head_branch: string;
  head_sha: string;
  event: string;
  status: string;
  conclusion: string | null;
  html_url: string;
  created_at: string;
}

// --- token storage -----------------------------------------------------------------------------------------------

export function storedToken(): { token: string; remember: boolean } | null {
  const session = sessionStorage.getItem(STORE);
  if (session) return { token: session, remember: false };
  const kept = localStorage.getItem(STORE);
  return kept ? { token: kept, remember: true } : null;
}

export function storeToken(token: string, remember: boolean) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(STORE, token);
}

export function clearToken() {
  sessionStorage.removeItem(STORE);
  localStorage.removeItem(STORE);
}

// --- requests ----------------------------------------------------------------------------------------------------

interface Auth {
  token: string;
  repo: string;
}

function explain(status: number, what: string, detail: string): string {
  switch (status) {
    case 401:
      return 'GitHub did not accept the token. It may be mistyped, expired or revoked: make a new one and connect again.';
    case 403:
      return `GitHub refused to ${what}. The token needs Contents and Actions set to Read and write for this repository, or GitHub is rate limiting: wait a minute and try again.`;
    case 404:
      return `GitHub could not find what it needed to ${what}. Check that the token was made for this repository and that the repository and branch exist.`;
    case 409:
      return `GitHub could not ${what} because the branch changed or is empty. Try again.`;
    case 422:
      return `GitHub rejected the request to ${what}${detail ? `: ${detail}` : ''}.`;
    default:
      return `GitHub answered ${status} when asked to ${what}${detail ? `: ${detail}` : ''}.`;
  }
}

async function call<T>(auth: Auth, path: string, what: string, init: RequestInit = {}, accept = 'application/vnd.github+json'): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${auth.token}`,
        Accept: accept,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  } catch {
    throw new GitHubError(`Could not reach GitHub to ${what}. Check the connection and try again.`);
  }
  if (!res.ok) {
    const detail = await res.json().then((b: { message?: string }) => b.message ?? '', () => '');
    throw new GitHubError(explain(res.status, what, detail), res.status);
  }
  if (res.status === 204) return undefined as T;
  return (accept.includes('raw') ? res.text() : res.json()) as Promise<T>;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

// --- connecting --------------------------------------------------------------------------------------------------

export async function connect(repo: string, token: string, branch?: string | null): Promise<Connection> {
  const auth = { token: token.trim(), repo };
  const info = await call<{ default_branch: string; permissions?: { push?: boolean } }>(auth, `/repos/${repo}`, 'read the repository');
  if (!info.permissions?.push) {
    throw new GitHubError(
      `This token can read ${repo} but not write to it. Make a token with Contents set to Read and write, for this repository only.`,
    );
  }
  const user = await call<{ login: string; avatar_url: string }>(auth, '/user', 'read the account');
  const target = branch || info.default_branch;
  if (branch) {
    await call(auth, `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, `find the branch ${branch}`).catch((e) => {
      throw e instanceof GitHubError && e.status === 404 ? new GitHubError(`The branch ${branch} does not exist in ${repo}.`, 404) : e;
    });
  }
  return {
    ...auth,
    branch: target,
    defaultBranch: info.default_branch,
    overridden: target !== info.default_branch,
    login: user.login,
    avatar: user.avatar_url,
  };
}

// --- merging -----------------------------------------------------------------------------------------------------

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => [k, sorted(v)]),
    );
  }
  return value;
}

/** 2-space indent, keys sorted, trailing newline: the same bytes for the same data. */
export const stringify = (value: unknown) => `${JSON.stringify(sorted(value), null, 2)}\n`;

const basename = (id: string) => id.slice(id.lastIndexOf('/') + 1);

export function mergeEdits(current: Record<string, Edit>, change: Change): Record<string, Edit> {
  const next = { ...current };
  for (const [id, c] of Object.entries(change.edits)) {
    const entry: Record<string, unknown> = { ...next[id] };
    for (const [key, value] of Object.entries(c)) {
      if (value === null || value === undefined) delete entry[key];
      else entry[key] = value;
    }
    if (Object.keys(entry).length) next[id] = entry as Edit;
    else delete next[id];
  }
  for (const id of change.deleted) delete next[id];
  return next;
}

export function mergeUploads(current: Record<string, Tags>, change: Change): Record<string, Tags> {
  const next = { ...current };
  for (const id of change.deleted) if (id.startsWith('uploads/')) delete next[basename(id)];
  for (const p of change.added) next[basename(p.id)] = p.tags;
  return next;
}

export function commitMessage(counts: Record<string, number>) {
  const parts = Object.entries(counts)
    .filter(([, n]) => n > 0)
    .map(([word, n]) => `${n} ${word}`);
  return `Dashboard: ${parts.join(', ') || 'no changes'}`;
}

// --- publishing --------------------------------------------------------------------------------------------------

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = () => reject(new GitHubError('Could not read a photograph to send it.'));
    reader.readAsDataURL(blob);
  });
}

async function readJson<T>(auth: Auth, sha: string, path: string): Promise<{ data: T; text: string | null }> {
  let text: string;
  try {
    text = await call<string>(auth, `/repos/${auth.repo}/contents/${path}?ref=${sha}`, `read ${path}`, {}, 'application/vnd.github.raw+json');
  } catch (e) {
    if (e instanceof GitHubError && e.status === 404) return { data: {} as T, text: null };
    throw e;
  }
  try {
    return { data: JSON.parse(text) as T, text };
  } catch {
    throw new GitHubError(`${path} in the repository is not valid JSON, so the dashboard will not overwrite it. Fix it on GitHub first.`);
  }
}

export interface Progress {
  done: number;
  total: number;
}

/**
 * Publishes the staged change as one commit on conn.branch. If the branch moves meanwhile the merge is redone
 * from the new head, up to three times.
 */
export async function publish(conn: Connection, change: Change, message: string, onProgress: (p: Progress) => void): Promise<{ sha: string; url: string }> {
  const { repo, branch } = conn;
  const blobs = new Map<string, string>(); // upload id -> blob sha, kept across retries: a blob never goes stale
  let done = 0;
  const step = (total: number) => onProgress({ done: ++done, total });
  const blob = async (content: string | Blob, total: number) => {
    const { sha } = await call<{ sha: string }>(conn, `/repos/${repo}/git/blobs`, 'store a file', {
      method: 'POST',
      body: JSON.stringify({ content: await base64(typeof content === 'string' ? new Blob([content]) : content), encoding: 'base64' }),
    });
    step(total);
    return sha;
  };

  for (let attempt = 0; ; attempt++) {
    const ref = await call<{ object: { sha: string } }>(conn, `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, `read the branch ${branch}`);
    const head = ref.object.sha;
    const commit = await call<{ tree: { sha: string } }>(conn, `/repos/${repo}/git/commits/${head}`, 'read the latest commit');

    const [edits, uploads] = await Promise.all([readJson<Record<string, Edit>>(conn, head, EDITS), readJson<Record<string, Tags>>(conn, head, UPLOADS)]);
    const files: { path: string; text: string }[] = [];
    const nextEdits = stringify(mergeEdits(edits.data, change));
    if (nextEdits !== edits.text && !(edits.text === null && nextEdits === '{}\n')) files.push({ path: EDITS, text: nextEdits });
    const nextUploads = stringify(mergeUploads(uploads.data, change));
    if (nextUploads !== uploads.text && !(uploads.text === null && nextUploads === '{}\n')) files.push({ path: UPLOADS, text: nextUploads });

    const pending = change.added.filter((p) => !blobs.has(p.id));
    const total = pending.length + files.length + 2; // the blobs, the tree, the branch update
    done = 0;
    onProgress({ done, total });

    const tree: { path: string; mode: '100644'; type: 'blob'; sha: string | null }[] = [];
    for (const p of pending) blobs.set(p.id, await blob(p.jpeg, total));
    for (const p of change.added) tree.push({ path: `photos/${p.id}`, mode: '100644', type: 'blob', sha: blobs.get(p.id)! });
    for (const f of files) tree.push({ path: f.path, mode: '100644', type: 'blob', sha: await blob(f.text, total) });
    for (const id of change.deleted) tree.push({ path: `photos/${id}`, mode: '100644', type: 'blob', sha: null });

    const made = await call<{ sha: string }>(conn, `/repos/${repo}/git/trees`, 'build the commit', {
      method: 'POST',
      body: JSON.stringify({ base_tree: commit.tree.sha, tree }),
    });
    step(total);
    const created = await call<{ sha: string }>(conn, `/repos/${repo}/git/commits`, 'create the commit', {
      method: 'POST',
      body: JSON.stringify({ message, tree: made.sha, parents: [head] }),
    });
    try {
      await call(conn, `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, `update the branch ${branch}`, {
        method: 'PATCH',
        body: JSON.stringify({ sha: created.sha, force: false }),
      });
    } catch (e) {
      const moved = e instanceof GitHubError && e.status === 422;
      if (moved && attempt < 2) continue; // the branch moved: merge again from its new head
      throw moved ? new GitHubError(`The branch ${branch} kept changing while publishing. Try again in a moment.`, 422) : e;
    }
    step(total);
    return { sha: created.sha, url: `https://github.com/${repo}/commit/${created.sha}` };
  }
}

// --- workflows ---------------------------------------------------------------------------------------------------

export async function dispatch(conn: Connection, workflow: 'icloud.yml' | 'deploy.yml') {
  await call(conn, `/repos/${conn.repo}/actions/workflows/${workflow}/dispatches`, `start ${workflow}`, {
    method: 'POST',
    body: JSON.stringify({ ref: conn.defaultBranch }),
  });
}

export async function listRuns(conn: Connection): Promise<Run[]> {
  const body = await call<{ workflow_runs: Run[] }>(conn, `/repos/${conn.repo}/actions/runs?per_page=10`, 'read the workflow runs');
  return body.workflow_runs;
}
