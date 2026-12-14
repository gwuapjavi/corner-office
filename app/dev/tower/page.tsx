import { notFound } from "next/navigation";
import { Suspense } from "react";
import Preview from "./Preview";

// Dev-only preview: /dev/tower?floor=42 jumps straight to a floor.
// Turned off in production so players can't peek at the top floors.
export default function TowerPreview() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}
