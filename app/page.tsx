import Link from "next/link";
import TowerScene from "@/components/TowerScene";

const TOP = 170;
const BOTTOM = 190;

export default function Home() {
  return (
    <main className="fixed inset-0 overflow-hidden">
      {/* The camera slowly pans up the tower to the clouds and back. What's above is a secret. */}
      <TowerScene floor={0} mode="attract" insets={{ top: TOP, right: 0, bottom: BOTTOM, left: 0 }} />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-4 pt-8 text-center sm:pt-12">
        <h1 className="px-outline font-pixel text-[30px] leading-[1.15] text-gold sm:text-[44px] lg:text-[64px]">
          CORNER
          <br />
          OFFICE
        </h1>
        <p className="px-outline-sm mt-4 text-[24px] uppercase leading-none text-white">
          70 floors. One office at the top.
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex justify-center p-3 pb-6">
        <div className="px-panel flex w-full max-w-sm flex-col gap-3 p-4">
          <Link href="/count" className="px-btn block bg-gold py-3 text-center text-[14px] text-ink">
            DAILY COUNT
          </Link>
          <p className="-mt-1 text-center text-[18px] leading-none text-[#8a84b8]">Mental math · 7 problems</p>
          <Link href="/climb" className="px-btn block bg-[#8a5ce8] py-3 text-center text-[14px] text-white">
            DAILY CLIMB
          </Link>
          <p className="-mt-1 text-center text-[18px] leading-none text-[#8a84b8]">IB technicals · 7 questions</p>
          <p className="text-center text-[18px] leading-none text-[#8a84b8]">
            New prompts every day at midnight ET
          </p>
        </div>
      </div>
    </main>
  );
}
