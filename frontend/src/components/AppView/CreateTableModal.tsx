import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { tablesApi } from '../../services/api'

interface CreateTableModalProps {
  isOpen: boolean
  onClose: () => void
}

interface FormData {
  tableName: string
  description: string
}

const CreateTableModal = ({ isOpen, onClose }: CreateTableModalProps) => {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>()

  const createMutation = useMutation({
    mutationFn: (data: FormData) => tablesApi.createTable(data.tableName, data.description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] })
      toast.success('Table created successfully')
      reset()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create table')
    },
  })

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Create New Table</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="tableName" className="block text-sm font-medium text-gray-700 mb-1">
              Table Name *
            </label>
            <input
              type="text"
              id="tableName"
              {...register('tableName', {
                required: 'Table name is required',
                pattern: {
                  value: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                  message: 'Table name must start with a letter and contain only letters, numbers, and underscores'
                },
                maxLength: {
                  value: 50,
                  message: 'Table name must be less than 50 characters'
                }
              })}
              className="input w-full"
              placeholder="e.g., customers, inventory, projects"
            />
            {errors.tableName && (
              <p className="text-red-600 text-sm mt-1">{errors.tableName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              {...register('description')}
              className="input w-full h-20 resize-none"
              placeholder="Optional description of what this table stores..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={createMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Table'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTableModal