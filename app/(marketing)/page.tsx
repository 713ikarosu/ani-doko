import { SearchBar } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeroSection } from "@/components/hero-section";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.65_0.08_195/0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,oklch(0.5_0.1_195/0.12),transparent_70%)]" />

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <HeroSection>
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            あに<span className="text-primary">どこ</span>
          </h1>
          <p className="text-lg text-muted-foreground sm:text-xl">
            「このアニメどこで見れる?」を5秒で解決
          </p>
        </div>

        <SearchBar />

        <div className="space-y-3 pt-4">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            対応サービス
          </p>
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <span className="rounded-full border border-orange-200 bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-700 dark:border-orange-800 dark:bg-orange-500/15 dark:text-orange-400">
              dアニメストア
            </span>
            <span className="rounded-full border border-blue-200 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-500/15 dark:text-blue-400">
              DMM TV
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400">
              U-NEXT
            </span>
          </div>
        </div>
      </HeroSection>
    </main>
  );
}
