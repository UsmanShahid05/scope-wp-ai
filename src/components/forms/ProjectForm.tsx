'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface ProjectFormProps {
  userId: string
  projectId?: string
  initialData?: {
    name: string
    description: string
    websiteType: string
  }
}

export default function ProjectForm({
 // userId,
 // projectId,
  initialData,
}: ProjectFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    websiteType: initialData?.websiteType || 'business',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!formData.name.trim()) {
        setError('Project name is required')
        setLoading(false)
        return
      }

      // Client-side only - we'll need an API route for actual submission
      // For now, this is a placeholder
      alert('Project form submitted. API integration coming in next batch.')
      
      setLoading(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Project Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-neutral-900 mb-2">
          Project Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="My WordPress Website"
          className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-neutral-900 mb-2">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Brief description of the project..."
          rows={4}
          className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
        />
      </div>

      {/* Website Type */}
      <div>
        <label htmlFor="websiteType" className="block text-sm font-medium text-neutral-900 mb-2">
          Website Type *
        </label>
        <select
          id="websiteType"
          name="websiteType"
          value={formData.websiteType}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
          required
        >
          <option value="business">Business Website</option>
          <option value="agency">Agency Website</option>
          <option value="portfolio">Portfolio</option>
          <option value="ecommerce">E-Commerce</option>
          <option value="blog">Blog</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Submit Button */}
      <div className="flex gap-4 pt-6">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Project'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-neutral-300 text-neutral-900 rounded-lg font-semibold hover:bg-neutral-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}