import type { Metadata } from "next";
import { TermsContent } from "./TermsContent";

export const metadata: Metadata = { title: "Prize terms · #SSS" };

export default function TermsPage() {
  return <TermsContent />;
}
