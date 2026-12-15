import { BRAND } from "@/lib/brand";

// "You dream it. We weave it." with the second sentence in crimson.
export default function Motto() {
  const [first, ...rest] = BRAND.motto.split(/(?<=\.)\s+/);
  return <>{first}{rest.length ? <> <em>{rest.join(" ")}</em></> : null}</>;
}
