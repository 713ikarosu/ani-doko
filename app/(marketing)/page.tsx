import { SearchBar } from "@/components/search-bar";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="flex w-full max-w-2xl flex-col items-center gap-10 text-center">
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
          <div className="flex items-center justify-center gap-6">
            <span className="rounded-full border border-orange-200 bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-700">
              dアニメストア
            </span>
            <span className="rounded-full border border-blue-200 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-700">
              DMM TV
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700">
              U-NEXT
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
