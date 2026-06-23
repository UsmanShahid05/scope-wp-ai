import Link from 'next/link'
import { auth } from '@clerk/nextjs'
import ProjectForm from '@/components/forms/ProjectForm'

export default async function NewProjectPage() {
  const { userId } = await auth()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Create New Project</h1>
        <p className="mt-2 text-neutral-600">
          Start a new WordPress website project
        </p>
      </div>

      {/* Form Container */}
      <div className="max-w-2xl">
        <div className="bg-white rounded-lg shadow border border-neutral-200 p-8">
          <ProjectForm userId={userId!} />
        </div>
      </div>

      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/projects"
          className="text-primary-600 hover:text-primary-700 font-semibold"
        >
          ← Back to Projects
        </Link>
      </div>
    </div>
  )
}