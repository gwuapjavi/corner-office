import type { Metadata } from "next";
import ClimbGame from "./ClimbGame";

export const metadata: Metadata = {
  title: "Daily Climb · Corner Office",
};

export default function ClimbPage() {
  return <ClimbGame />;
}
