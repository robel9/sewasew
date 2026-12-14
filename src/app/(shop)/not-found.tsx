import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container empty">
      <h1>Page not found</h1>
      <p>The page may have moved. Try searching, or start from our collections.</p>
      <Link href="/collections/all" className="btn">Shop all</Link>
    </div>
  );
}
