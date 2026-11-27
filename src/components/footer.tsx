import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./brand-logo";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="rounded-xl bg-white p-2 w-fit"><BrandLogo /></div>
          <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">
            Trusted home and device repair, from first request to a completed job.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Quick links</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/services" className="hover:text-white">Services</Link>
            <Link href="/about" className="hover:text-white">How It Works</Link>
          </div>
        </div>

        <div>
          <h2 className="footer-heading">Popular categories</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            {categories.slice(0, 5).map((category) => (
              <Link key={category} href={`/services?category=${encodeURIComponent(category)}`} className="hover:text-white">
                {category}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="footer-heading">Contact</h2>
          <div className="mt-4 flex flex-col gap-4 text-sm">
            <a href="mailto:hello@fixmate.com" className="flex items-center gap-2 hover:text-white"><Mail size={16} /> hello@fixmate.com</a>
            <a href="tel:+8801700000000" className="flex items-center gap-2 hover:text-white"><Phone size={16} /> +880 1700-000000</a>
            <span className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> Mirpur, Dhaka, Bangladesh</span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} FixMate. All rights reserved.</p>
          <a href="https://x.com" target="_blank" rel="noreferrer" className="font-semibold hover:text-white" aria-label="FixMate on X">
            <span aria-hidden="true">𝕏</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
