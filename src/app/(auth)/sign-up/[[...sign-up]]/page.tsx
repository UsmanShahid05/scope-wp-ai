import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">
            Create Your Account
          </h1>
          <p className="text-neutral-600">
            Join ScopeWP AI and start generating WordPress websites with AI.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <SignUp 
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'shadow-none',
              },
            }}
            redirectUrl="/dashboard"
          />
        </div>

        <p className="text-center text-sm text-neutral-600 mt-6">
          Already have an account?{' '}
          <a 
            href="/sign-in" 
            className="text-primary-600 font-semibold hover:text-primary-700"
          >
            Sign in here
          </a>
        </p>
      </div>
    </div>
  )
}