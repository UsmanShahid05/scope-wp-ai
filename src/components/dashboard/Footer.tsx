import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white px-8 py-6 mt-12">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-neutral-600">
          &copy; {new Date().getFullYear()} ScopeWP AI. All rights reserved.
        </p>

        <div className="flex items-center gap-6">
          <Link
            href="#"
            className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Documentation
          </Link>
          <Link
            href="#"
            className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Support
          </Link>
          <Link
            href="#"
            className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  )
}