// Settings: connect to GitHub with a token for this one repository, and see what it is connected to.
import * as React from 'react';
import { ExternalLink } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { TOKEN_PAGE } from '@/lib/github';
import { useDash } from './context';
import { PageHeader } from './parts';

function Setting({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 py-2.5">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-mono text-xs leading-5 break-all">{children}</dd>
    </div>
  );
}

export function Settings() {
  const { auth, conn, repository, signIn, signOut } = useDash();
  const [token, setToken] = React.useState('');
  const [remember, setRemember] = React.useState(false);
  const checking = auth.status === 'checking';

  return (
    <>
      <PageHeader title="Settings" description="How the dashboard reaches the repository." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {conn ? (
          <Card className="gap-4 p-5 shadow-none">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={conn.avatar} alt="" />
                <AvatarFallback>{conn.login.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-medium">{conn.login}</h2>
                <p className="text-sm text-muted-foreground">Connected to GitHub</p>
              </div>
              <Button variant="outline" onClick={signOut}>
                Disconnect
              </Button>
            </div>
            <dl className="divide-y divide-border border-y border-border text-sm">
              <Setting term="Repository">
                <a className="underline underline-offset-4" href={`https://github.com/${conn.repo}`} target="_blank" rel="noreferrer">
                  {conn.repo}
                </a>
              </Setting>
              <Setting term="Default branch">{conn.defaultBranch}</Setting>
              <Setting term="Publishes to">{conn.branch}</Setting>
            </dl>
            <p className="text-sm text-muted-foreground">The token stays in this browser only. Disconnect removes it.</p>
          </Card>
        ) : (
          <Card className="gap-4 p-5 shadow-none">
            <h2 className="text-base font-medium">Connect GitHub</h2>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (token.trim()) void signIn(token, remember).then((ok) => ok && setToken(''));
              }}
            >
              <div className="grid gap-1.5">
                <Label htmlFor="token">Personal access token</Label>
                <Input id="token" type="password" autoComplete="off" spellCheck={false} placeholder="github_pat_…" value={token} onChange={(e) => setToken(e.target.value)} className="font-mono" />
                {auth.status === 'out' && auth.error && (
                  <p role="alert" className="text-sm text-destructive">
                    {auth.error}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
                <Label htmlFor="remember" className="font-normal">
                  Remember on this device
                </Label>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={checking || !token.trim()}>
                  {checking && <Spinner />} Connect
                </Button>
                <Button type="button" variant="ghost" asChild>
                  <a href={TOKEN_PAGE} target="_blank" rel="noreferrer">
                    Make a token on GitHub <ExternalLink />
                  </a>
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card className="gap-3 p-5 shadow-none">
          <h2 className="text-base font-medium">The token to make</h2>
          <p className="text-sm text-muted-foreground">On GitHub, choose a fine-grained token with these settings. It then works for this repository only.</p>
          <dl className="divide-y divide-border border-y border-border text-sm">
            <Setting term="Repository access">Only select repositories: {repository}</Setting>
            <Setting term="Contents">Read and write</Setting>
            <Setting term="Actions">Read and write</Setting>
            <Setting term="Metadata">Read (GitHub adds it)</Setting>
          </dl>
          <p className="text-sm text-muted-foreground">
            Contents lets the dashboard publish. Actions lets it start the iCloud sync and a rebuild, and read their runs. The token is kept in this browser, in session storage unless you choose to remember it.
          </p>
        </Card>
      </div>
    </>
  );
}
