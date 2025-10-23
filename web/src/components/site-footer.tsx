import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
        <p>&copy; {new Date().getFullYear()} PdfDocumenty. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link
            href="mailto:founder@pdfdocumenty.com"
            className="transition hover:text-white"
          >
            Contact
          </Link>
          <Link href="#docs" className="transition hover:text-white">
            API Docs
          </Link>
          <Link href="#pricing" className="transition hover:text-white">
            Pricing
          </Link>
        </div>
      </div>
    </footer>
  );
}
