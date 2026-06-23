import { SignIn } from '@clerk/nextjs'
import Link from 'next/link'

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">
            Sign In to ScopeWP AI
          </h1>
          <p className="text-neutral-600 mb-4">
            Welcome back! Sign in to your account to continue.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <SignIn 
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'shadow-none',
              },
            }}
            redirectUrl="/dashboard"
            signUpUrl="/sign-up"
          />
        </div>

        <div className="mt-6 text-center text-sm text-neutral-600">
          <p>Don't have an account?{' '}
            <Link 
              href="/sign-up" 
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              Sign up here
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center text-xs text-neutral-500">
          <p>Having trouble signing in?{' '}
            <Link 
              href="/account" 
              className="text-primary-600 hover:text-primary-700 underline"
            >
              Use account portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}