import type { Metadata } from "next";
import Builder from "./Builder";

export const metadata: Metadata = {
  title: "Design your own",
  description: "Design your own habesha kemis, dress, shirt or suit: choose the fabric, tibeb pattern and embroidery, add your measurements and get a quote from Sewasew's atelier.",
};

export default function Page() {
  return <Builder />;
}
