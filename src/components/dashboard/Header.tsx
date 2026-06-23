import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'

export default function Header() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="flex items-center justify-between px-8 py-4">
        {/* Logo/Brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary-600 text-white p-2 rounded-lg">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-neutral-900">
            ScopeWP AI
          </span>
        </Link>

        {/* Right Side - User Menu */}
        <div className="flex items-center gap-4">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  )
}