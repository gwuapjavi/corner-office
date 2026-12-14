import type { Metadata } from "next";
import CountGame from "./CountGame";

export const metadata: Metadata = {
  title: "Daily Count · Corner Office",
};

export default function CountPage() {
  return <CountGame />;
}
