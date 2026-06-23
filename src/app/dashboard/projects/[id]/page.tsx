import Link from 'next/link'
import { auth } from '@clerk/nextjs'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma/client'
// import ProjectForm from '@/components/forms/ProjectForm'

interface ProjectPageProps {
  params: {
    id: string
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { userId } = await auth()

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: { blueprint: true, _count: { select: { generations: true } } },
  })

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-neutral-600 mb-4">Project not found</p>
        <Link
          href="/dashboard/projects"
          className="text-primary-600 hover:text-primary-700 font-semibold"
        >
          Back to Projects
        </Link>
      </div>
    )
  }

  if (project.userId !== userId) {
    redirect('/dashboard/projects')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">
            {project.name}
          </h1>
          <p className="mt-2 text-neutral-600">
            Project ID: {project.id}
          </p>
        </div>
        <Link
          href="/dashboard/projects"
          className="text-neutral-600 hover:text-neutral-900"
        >
          ← Back
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Details */}
          <div className="bg-white rounded-lg shadow border border-neutral-200 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">
              Project Details
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-neutral-600">
                  Project Name
                </p>
                <p className="text-neutral-900 mt-1">{project.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-600">
                  Description
                </p>
                <p className="text-neutral-900 mt-1">
                  {project.description || 'No description'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-600">
                  Website Type
                </p>
                <p className="text-neutral-900 mt-1 capitalize">
                  {project.websiteType}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-600">
                  Created
                </p>
                <p className="text-neutral-900 mt-1">
                  {new Date(project.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Blueprint Status */}
          {project.blueprint ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-2">
                Blueprint Ready
              </h3>
              <p className="text-green-700 text-sm">
                This project has a blueprint. You can generate code from it.
              </p>
              <button className="mt-4 inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">
                Generate Code
              </button>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <h3 className="font-semibold text-yellow-900 mb-2">
                No Blueprint Yet
              </h3>
              <p className="text-yellow-700 text-sm">
                Create a blueprint to start generating WordPress code.
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <div className="bg-white rounded-lg shadow border border-neutral-200 p-6">
            <h3 className="font-semibold text-neutral-900 mb-4">Statistics</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-neutral-600">Generations</p>
                <p className="text-2xl font-bold text-neutral-900 mt-1">
                  {project._count.generations}
                </p>
              </div>
              <div className="pt-4 border-t border-neutral-200">
                <p className="text-sm text-neutral-600">Status</p>
                <p className="mt-1">
                  {project.blueprint ? (
                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                      Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-semibold">
                      No Blueprint
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow border border-neutral-200 p-6">
            <h3 className="font-semibold text-neutral-900 mb-4">Actions</h3>
            <div className="space-y-2">
              <Link
                href={`/dashboard/projects/${project.id}?edit=true`}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold hover:bg-primary-50"
              >
                Edit Project
              </Link>
              <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-red-600 text-red-600 rounded-lg font-semibold hover:bg-red-50">
                Delete Project
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}