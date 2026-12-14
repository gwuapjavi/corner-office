"use client";

import { useSearchParams } from "next/navigation";
import TowerScene from "@/components/TowerScene";

export default function Preview() {
  const params = useSearchParams();
  return (
    <div className="fixed inset-0">
      <TowerScene
        floor={Number(params.get("floor") ?? 0)}
        mode={params.get("mode") === "attract" ? "attract" : "play"}
      />
    </div>
  );
}
