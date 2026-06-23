import Link from 'next/link'
import { auth } from '@clerk/nextjs'
import { prisma } from '@/lib/prisma/client'

export default async function ProjectsPage() {
  const { userId } = await auth()

  const projects = await prisma.project.findMany({
    where: { userId: userId! },
    include: {
      blueprint: true,
      _count: {
        select: { generations: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Projects</h1>
          <p className="mt-2 text-neutral-600">
            Manage all your WordPress projects
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          + New Project
        </Link>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-white rounded-lg shadow border border-neutral-200 px-6 py-12 text-center">
          <p className="text-neutral-600 mb-4">
            You don't have any projects yet.
          </p>
          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
          >
            Create Your First Project
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-lg shadow border border-neutral-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {project.name}
                  </h3>
                  <p className="text-sm text-neutral-600 mt-1 capitalize">
                    {project.websiteType}
                  </p>
                </div>
                {project.blueprint && (
                  <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                    Ready
                  </span>
                )}
              </div>

              <p className="text-neutral-600 text-sm mb-4 line-clamp-2">
                {project.description || 'No description'}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-neutral-200">
                <div>
                  <p className="text-xs text-neutral-600 uppercase font-semibold">
                    Generations
                  </p>
                  <p className="text-lg font-bold text-neutral-900 mt-1">
                    {project._count.generations}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-600 uppercase font-semibold">
                    Created
                  </p>
                  <p className="text-sm text-neutral-900 mt-1">
                    {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/dashboard/projects/${project.id}`}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors text-sm"
                >
                  View
                </Link>
                <Link
                  href={`/dashboard/projects/${project.id}`}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors text-sm"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}