import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { getCurrentSeason } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { year, season } = getCurrentSeason();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center gap-6 px-4">
          <Link href="/" className="text-xl font-bold tracking-tight shrink-0">
            あに<span className="text-primary">どこ</span>
          </Link>
          <nav className="hidden items-center gap-1 text-sm sm:flex">
            <Link
              href={`/season/${year}/${season.toLowerCase()}`}
              className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              今期アニメ
            </Link>
          </nav>
          <div className="ml-auto flex-1 max-w-sm">
            <SearchBar />
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
