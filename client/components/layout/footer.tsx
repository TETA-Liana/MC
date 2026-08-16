import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-pink-100 bg-white py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 md:flex-row">
        <p>© {new Date().getFullYear()} MamaLink. Caring for mothers, together.</p>
        <div className="flex gap-6">
          <Link href="/about" className="hover:text-primary">About</Link>
          <Link href="/contact" className="hover:text-primary">Contact</Link>
          <Link href="/hospitals" className="hover:text-primary">Hospitals</Link>
        </div>
      </div>
    </footer>
  );
}
