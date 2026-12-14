import type { Metadata } from "next";
import Link from "next/link";
import CountGame from "./CountGame";

export const metadata: Metadata = {
  title: "Daily Count · Corner Office",
};

export default function CountPage() {
  return (
    <main className="flex flex-1 flex-col items-center gap-8 p-6">
      <Link href="/" className="self-start text-sm text-slate-400 hover:text-slate-200">
        ← Corner Office
      </Link>
      <CountGame />
    </main>
  );
}
