// The header's controls: the command menu (⌘K), the GitHub link, the theme switch and, on phones, the menu sheet.
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Copy,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { GitHubIcon, LinkedInIcon } from '@/components/site/brand-icons';
import { currentTheme, toggleTheme, type Theme } from '@/lib/theme';

export interface Link {
  label: string;
  href: string;
}

interface Props {
  /** Section links, already resolved for the page they are on. */
  sections: Link[];
  /** Work items and side projects, to jump to from the command menu. */
  projects: Link[];
  photographs: string;
  dashboard: string;
  github: string;
  linkedin: string;
  email: string;
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

function useTheme() {
  const [theme, set] = useState<Theme>('light');
  useEffect(() => {
    set(currentTheme());
    const on = (e: Event) => set((e as CustomEvent<Theme>).detail);
    addEventListener('themechange', on);
    return () => removeEventListener('themechange', on);
  }, []);
  return theme;
}

function ThemeButton() {
  const theme = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Switch to the ${next} theme`}
      title={`Switch to the ${next} theme`}
      onClick={(e) => toggleTheme(e.currentTarget)}
      className="relative text-muted-foreground hover:text-foreground"
    >
      <Sun strokeWidth={1.5} className="transition-[scale,rotate] duration-300 dark:scale-0 dark:-rotate-90" />
      <Moon
        strokeWidth={1.5}
        className="absolute scale-0 rotate-90 transition-[scale,rotate] duration-300 dark:scale-100 dark:rotate-0"
      />
    </Button>
  );
}

export default function HeaderActions({ sections, projects, photographs, dashboard, github, linkedin, email }: Props) {
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [mod, setMod] = useState('Ctrl');
  const theme = useTheme();

  useEffect(() => {
    if (isMac()) setMod('⌘');
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, []);

  const run = (action: () => void) => {
    setOpen(false);
    action();
  };
  const go = (href: string) => run(() => location.assign(href));
  const away = (href: string) => run(() => window.open(href, '_blank', 'noopener'));

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="hidden w-52 justify-between font-normal text-muted-foreground shadow-none lg:inline-flex"
      >
        <span className="flex items-center gap-2">
          <Search strokeWidth={1.5} />
          Search the site
        </span>
        <KbdGroup>
          <Kbd>{mod}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label="Search the site"
        className="text-muted-foreground hover:text-foreground lg:hidden"
      >
        <Search strokeWidth={1.5} />
      </Button>
      <Button variant="ghost" size="icon-sm" asChild className="text-muted-foreground hover:text-foreground">
        <a href={github} aria-label="GitHub" title="GitHub">
          <GitHubIcon className="size-4" />
        </a>
      </Button>
      <ThemeButton />

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Menu" className="text-muted-foreground hover:text-foreground md:hidden">
            <Menu strokeWidth={1.5} />
          </Button>
        </SheetTrigger>
        <SheetContent side="top" className="gap-0 pb-6">
          <SheetHeader className="pb-2">
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription className="sr-only">Sections of this site and where else to find me</SheetDescription>
          </SheetHeader>
          <nav aria-label="Sections" className="px-4">
            <ul className="divide-y divide-border border-y border-border">
              {[...sections, { label: 'All photographs', href: photographs }].map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    onClick={() => setSheet(false)}
                    className="flex items-center justify-between py-3 text-2xl tracking-tight"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href={github}>
                  <GitHubIcon className="size-4" /> GitHub
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={linkedin}>
                  <LinkedInIcon className="size-3.5" /> LinkedIn
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={`mailto:${email}`}>
                  <Mail strokeWidth={1.5} /> Email
                </a>
              </Button>
            </div>
          </nav>
        </SheetContent>
      </Sheet>

      <CommandDialog open={open} onOpenChange={setOpen} title="Search the site" description="Jump to a section, a project or a link">
        <CommandInput placeholder="Type a section, a project or an action" />
        <CommandList>
          <CommandEmpty>Nothing here by that name.</CommandEmpty>
          <CommandGroup heading="Sections">
            {sections.map((s) => (
              <CommandItem key={s.href} onSelect={() => go(s.href)}>
                {s.label}
              </CommandItem>
            ))}
            <CommandItem onSelect={() => go(photographs)}>
              <Camera strokeWidth={1.5} />
              All photographs
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Projects">
            {projects.map((p) => (
              <CommandItem key={p.href} onSelect={() => go(p.href)}>
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => run(() => navigator.clipboard?.writeText(email))}>
              <Copy strokeWidth={1.5} />
              Copy my email address
            </CommandItem>
            <CommandItem onSelect={() => run(() => toggleTheme())}>
              {theme === 'dark' ? <Sun strokeWidth={1.5} /> : <Moon strokeWidth={1.5} />}
              Switch to the {theme === 'dark' ? 'light' : 'dark'} theme
            </CommandItem>
            <CommandItem onSelect={() => go(dashboard)}>
              <LayoutDashboard strokeWidth={1.5} />
              Manage photographs
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Elsewhere">
            <CommandItem onSelect={() => away(github)}>
              <GitHubIcon className="size-4" />
              GitHub
              <CommandShortcut><ArrowUpRight strokeWidth={1.5} /></CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => away(linkedin)}>
              <LinkedInIcon className="size-3.5" />
              LinkedIn
              <CommandShortcut><ArrowUpRight strokeWidth={1.5} /></CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => go(`mailto:${email}`)}>
              <Mail strokeWidth={1.5} />
              Email
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
