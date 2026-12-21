// The dashboard island: sidebar shell, top bar, and the five views. Everything else lives beside it.
import * as React from 'react';
import { ChevronsUpDown, ExternalLink, Images, KeyRound, LayoutDashboard, LogOut, Moon, Plus, RefreshCw, Settings as SettingsIcon, Sun, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Spinner } from '@/components/ui/spinner';
import { Toaster } from '@/components/ui/sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { href } from '@/lib/url';
import { currentTheme, toggleTheme } from '@/lib/theme';
import type { LibraryPhoto } from '@/lib/library';
import { DashProvider, useDash, type View } from './context';
import { Add } from './Add';
import { Editor } from './Editor';
import { Overview } from './Overview';
import { Photographs } from './Photographs';
import { Settings } from './Settings';
import { Sync } from './Sync';

const NAV: { view: View; title: string; icon: typeof Images }[] = [
  { view: 'overview', title: 'Overview', icon: LayoutDashboard },
  { view: 'photographs', title: 'Photographs', icon: Images },
  { view: 'sync', title: 'Sync and deploy', icon: RefreshCw },
  { view: 'settings', title: 'Settings', icon: SettingsIcon },
];
const TITLES: Record<View, string> = { overview: 'Overview', photographs: 'Photographs', add: 'Add photographs', sync: 'Sync and deploy', settings: 'Settings' };

function AppSidebar({ name }: { name: string }) {
  const { view, go, auth, conn, signOut, summary } = useDash();
  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="gap-3">
        {/* The site's own mark: the signal square in the icon column, then the name. */}
        <div className="flex h-8 items-center gap-2 px-2">
          <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden>
            <span className="size-2.5 rounded-[2px] bg-signal" />
          </span>
          <span className="truncate text-sm font-medium group-data-[collapsible=icon]:hidden">{name}</span>
        </div>
        <Button className="w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:px-0" onClick={() => go('add')} aria-label="Add photographs">
          <Plus />
          <span className="group-data-[collapsible=icon]:hidden">Add photographs</span>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map(({ view: v, title, icon: Icon }) => (
                <SidebarMenuItem key={v}>
                  <SidebarMenuButton isActive={view === v} tooltip={title} onClick={() => go(v)}>
                    <Icon />
                    <span>{title}</span>
                  </SidebarMenuButton>
                  {v === 'photographs' && summary.total > 0 && <SidebarMenuBadge className="font-mono tabular-nums">{summary.total}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            {conn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent" tooltip={conn.login}>
                    <Avatar className="size-8 rounded-lg">
                      <AvatarImage src={conn.avatar} alt="" />
                      <AvatarFallback className="rounded-lg">{conn.login.slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="grid flex-1 text-left leading-tight">
                      <span className="truncate text-sm font-medium">{conn.login}</span>
                      <span className="truncate font-mono text-xs text-muted-foreground">{conn.branch}</span>
                    </span>
                    <ChevronsUpDown className="ml-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="min-w-56">
                  <DropdownMenuLabel className="font-normal">
                    <span className="block text-sm text-foreground">{conn.login}</span>
                    <span className="block font-mono text-xs text-muted-foreground">{conn.repo}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={signOut}>
                    <LogOut /> Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <SidebarMenuButton size="lg" tooltip="Connect GitHub" onClick={() => go('settings')} disabled={auth.status === 'checking'}>
                {auth.status === 'checking' ? <Spinner /> : <KeyRound />}
                <span className="group-data-[collapsible=icon]:hidden">{auth.status === 'checking' ? 'Connecting' : 'Connect GitHub'}</span>
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

const themeSubscribe = (notify: () => void) => {
  window.addEventListener('themechange', notify);
  return () => window.removeEventListener('themechange', notify);
};

function ThemeButton() {
  const theme = React.useSyncExternalStore(themeSubscribe, currentTheme, () => 'light' as const);
  return (
    <Button variant="ghost" size="icon-sm" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={(e) => toggleTheme(e.currentTarget)}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}

function PublishButton() {
  const { summary, blocked, publishing, publishNow } = useDash();
  const n = summary.total;
  const button = (
    <Button size="sm" disabled={Boolean(blocked) || Boolean(publishing)} onClick={() => void publishNow()} className={blocked ? 'pointer-events-none' : undefined}>
      {publishing ? (
        <>
          <Spinner />
          <span className="tabular-nums">
            Publishing {Math.min(publishing.done, publishing.total)} of {publishing.total}
          </span>
        </>
      ) : (
        <span className="tabular-nums">{n > 0 ? `Publish ${n}` : 'Publish'}</span>
      )}
    </Button>
  );
  if (!blocked) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {button}
        </span>
      </TooltipTrigger>
      <TooltipContent>{blocked}</TooltipContent>
    </Tooltip>
  );
}

function TopBar() {
  const { view, summary, discard, publishing } = useDash();
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4 md:rounded-t-xl">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mx-1 data-vertical:h-4 data-vertical:self-center" />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="hidden text-muted-foreground sm:inline-flex">Dashboard</BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{TITLES[view]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        {summary.total > 0 && (
          <>
            <span className="mr-1 hidden text-sm text-muted-foreground tabular-nums lg:inline">
              {summary.total} staged {summary.total === 1 ? 'change' : 'changes'}
            </span>
            <Button size="sm" variant="ghost" onClick={discard} disabled={Boolean(publishing)} aria-label="Discard staged changes">
              <X /> <span className="hidden sm:inline">Discard</span>
            </Button>
          </>
        )}
        <PublishButton />
        <Button size="sm" variant="ghost" asChild className="hidden md:inline-flex">
          <a href={href('/')}>
            View site <ExternalLink />
          </a>
        </Button>
        <ThemeButton />
      </div>
    </header>
  );
}

const VIEW_COMPONENTS: Record<View, React.ComponentType> = { overview: Overview, photographs: Photographs, add: Add, sync: Sync, settings: Settings };

function Shell({ name }: { name: string }) {
  const { view, conn } = useDash();
  const Current = VIEW_COMPONENTS[view];
  return (
    <SidebarProvider defaultOpen={window.innerWidth >= 1100}>
      <AppSidebar name={name} />
      <SidebarInset className="min-w-0 md:peer-data-[variant=inset]:border md:peer-data-[variant=inset]:border-border">
        <TopBar />
        <div className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-6">
          {conn?.overridden && (
            <p className="mb-6 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground">
              Publishing to the branch <span className="font-mono text-foreground">{conn.branch}</span>, not {conn.defaultBranch}.
            </p>
          )}
          <Current />
        </div>
      </SidebarInset>
      <Editor />
    </SidebarProvider>
  );
}

export default function Dashboard({ photos, repository, name }: { photos: LibraryPhoto[]; repository: string; name: string }) {
  return (
    <TooltipProvider delayDuration={200}>
      <DashProvider repository={repository} photos={photos}>
        <Shell name={name} />
      </DashProvider>
      <Toaster />
    </TooltipProvider>
  );
}
