import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileMenu } from "@/components/mobile-menu";
import { getCurrentSeason } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { year, season } = getCurrentSeason();
  const seasonHref = `/season/${year}/${season.toLowerCase()}`;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4">
          <MobileMenu seasonHref={seasonHref} />
          <Link href="/" className="text-xl font-bold tracking-tight shrink-0">
            あに<span className="text-primary">どこ</span>
          </Link>
          <nav className="hidden items-center gap-1 text-sm sm:flex">
            <Link
              href={seasonHref}
              className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              今期アニメ
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex-1 max-w-sm">
              <SearchBar />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="container mx-auto flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-border/60">
        <div className="container mx-auto flex items-center justify-center px-4 py-6">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} あにどこ
          </p>
        </div>
      </footer>
    </div>
  );
}
