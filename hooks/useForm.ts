'use client'

import { useState, useCallback, useRef } from 'react'
import { z } from 'zod'

interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

interface UseFormProps {
  initialValues: Record<string, any>
  onSubmit: (values: Record<string, any>) => Promise<void>
  validationSchema?: z.ZodSchema
}

export function useForm({ initialValues, onSubmit, validationSchema }: UseFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const validateForm = useCallback((): ValidationResult => {
    if (!validationSchema) {
      return { isValid: true, errors: {} }
    }

    try {
      validationSchema.parse(values)
      setErrors({})
      return { isValid: true, errors: {} }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors: Record<string, string> = {}
        error.errors.forEach(err => {
          const path = err.path.join('.')
          formattedErrors[path] = err.message
        })
        setErrors(formattedErrors)
        return { isValid: false, errors: formattedErrors }
      }
      return { isValid: false, errors: {} }
    }
  }, [values, validationSchema])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target
      const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value

      setValues(prev => ({
        ...prev,
        [name]: finalValue,
      }))

      // Validate on change if field was touched
      if (touched[name]) {
        validateForm()
      }
    },
    [touched, validateForm]
  )

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name } = e.target
      setTouched(prev => ({
        ...prev,
        [name]: true,
      }))
      validateForm()
    },
    [validateForm]
  )

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()

      const { isValid } = validateForm()

      if (!isValid) {
        return
      }

      setIsSubmitting(true)
      try {
        await onSubmit(values)
      } catch (error) {
        console.error('Form submission error:', error)
      } finally {
        setIsSubmitting(false)
      }
    },
    [values, validateForm, onSubmit]
  )

  const resetForm = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }, [initialValues])

  return {
    values,
    errors,
    isSubmitting,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue: (field: string, value: any) => {
      setValues(prev => ({ ...prev, [field]: value }))
    },
    setFieldTouched: (field: string, isTouched: boolean) => {
      setTouched(prev => ({ ...prev, [field]: isTouched }))
    },
    resetForm,
  }
}
