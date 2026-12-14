import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="space-y-2">
        <h1 className="text-5xl font-bold tracking-tight">Corner Office</h1>
        <p className="text-slate-400">Climb the tower. New prompts every day at midnight Eastern.</p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link
          href="/count"
          className="rounded-lg bg-amber-400 py-3 font-semibold text-slate-950 hover:bg-amber-300"
        >
          Daily Count
        </Link>
        <span className="rounded-lg border border-slate-700 py-3 text-slate-500">
          Daily Climb · coming soon
        </span>
      </div>
    </main>
  );
}
