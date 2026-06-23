import Link from 'next/link'
import { auth } from '@clerk/nextjs'
import { prisma } from '@/lib/prisma/client'

export default async function DashboardPage() {
  const { userId } = await auth()

  // Get user's projects
  const projects = await prisma.project.findMany({
    where: { userId: userId! },
    include: {
      blueprint: true,
      _count: {
        select: { generations: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  const totalProjects = await prisma.project.count({
    where: { userId: userId! },
  })

  const totalGenerations = await prisma.generation.count({
    where: { project: { userId: userId! } },
  })

  const totalTokens = await prisma.apiUsage.aggregate({
    where: { userId: userId! },
    _sum: { tokensUsed: true },
  })

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
          <p className="mt-2 text-neutral-600">
            Welcome back! Here's an overview of your projects.
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          + New Project
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Projects */}
        <div className="bg-white rounded-lg shadow p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">
                Total Projects
              </p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                {totalProjects}
              </p>
            </div>
            <div className="bg-primary-100 p-3 rounded-lg">
              <svg
                className="w-6 h-6 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Generations */}
        <div className="bg-white rounded-lg shadow p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">
                Code Generations
              </p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                {totalGenerations}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600"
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
          </div>
        </div>

        {/* Total Tokens Used */}
        <div className="bg-white rounded-lg shadow p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">
                Tokens Used
              </p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                {totalTokens._sum.tokensUsed || 0}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-lg shadow border border-neutral-200">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h2 className="text-lg font-semibold text-neutral-900">
            Recent Projects
          </h2>
        </div>

        {projects.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-neutral-600 mb-4">
              You haven't created any projects yet.
            </p>
            <Link
              href="/dashboard/projects/new"
              className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                    Project Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                    Generations
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-600 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-neutral-900">
                        {project.name}
                      </p>
                      <p className="text-sm text-neutral-600 mt-1">
                        {project.description || 'No description'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-neutral-600 capitalize">
                        {project.websiteType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-neutral-900 font-medium">
                        {project._count.generations}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {project.blueprint ? (
                        <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-semibold">
                          No Blueprint
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/projects/${project.id}`}
                        className="text-primary-600 hover:text-primary-700 font-semibold text-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Quick Start
          </h3>
          <p className="text-neutral-600 mb-4">
            Create a new project and generate WordPress code from your scope.
          </p>
          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            New Project
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow p-6 border border-neutral-200">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Documentation
          </h3>
          <p className="text-neutral-600 mb-4">
            Learn how to use ScopeWP AI to generate WordPress websites.
          </p>
          <Link
            href="#"
            className="inline-flex items-center justify-center px-4 py-2 border border-primary-600 text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
          >
            Read Docs
          </Link>
        </div>
      </div>
    </div>
  )
}