import Link from 'next/link'
import { SignedIn, SignedOut } from '@clerk/nextjs'

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] px-4">
      <div className="max-w-2xl text-center">
        {/* Logo/Brand */}
        <h1 className="text-5xl font-bold text-neutral-900 mb-4">
          ScopeWP AI
        </h1>

        {/* Tagline */}
        <p className="text-xl text-neutral-600 mb-8">
          From Scope to WordPress Website in Minutes
        </p>

        {/* Description */}
        <p className="text-neutral-500 mb-12 text-lg">
          Transform your project requirements into complete, production-ready
          WordPress websites using AI. Get from concept to deployment faster than ever.
        </p>

        {/* CTA Buttons */}
        <SignedOut>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/sign-up"
              className="px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/sign-in"
              className="px-8 py-3 border border-primary-600 text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/dashboard"
              className="px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </SignedIn>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-t border-neutral-200">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              Text to Code
            </h3>
            <p className="text-neutral-600">
              Paste your project scope and let AI generate complete WordPress code
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              Production Ready
            </h3>
            <p className="text-neutral-600">
              Clean, secure, and follows WordPress standards out of the box
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              Fast Iteration
            </h3>
            <p className="text-neutral-600">
              Update your project anytime with iterative AI-powered refinements
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="text-sm text-neutral-500 pt-8">
          <p>System Status: <span className="text-green-600 font-semibold">All Systems Operational</span></p>
        </div>
      </div>
    </div>
  )
}