'use client'

import { useState } from 'react'
// import { useRouter } from 'next/navigation'

interface DeleteProjectDialogProps {
  projectId: string
  projectName: string
  isOpen: boolean
  onClose: () => void
}

export default function DeleteProjectDialog({
 // projectId,
  projectName,
  isOpen,
  onClose,
}: DeleteProjectDialogProps) {
 // const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    setLoading(true)
    try {
      // API integration coming in next batch
      alert('Delete functionality coming soon')
      setLoading(false)
    } catch (error) {
      alert('Failed to delete project')
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">
          Delete Project?
        </h2>
        <p className="text-neutral-600 mb-6">
          Are you sure you want to delete "{projectName}"? This action cannot be undone.
        </p>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-neutral-300 text-neutral-900 rounded-lg font-semibold hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}