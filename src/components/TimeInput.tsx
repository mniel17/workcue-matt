import React, { useState, useEffect } from 'react'

interface TimeInputProps {
  value: string
  onChange: (value: string) => void
  className?: string
  placeholder?: string
}

export function TimeInput({ value, onChange, className = '' }: TimeInputProps) {
  const [tempValue, setTempValue] = useState(value)

  // Update tempValue when value prop changes
  useEffect(() => {
    setTempValue(value)
  }, [value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setTempValue(newValue)
    onChange(newValue)
  }

  return (
    <input
      type="time"
      value={tempValue}
      onChange={handleInputChange}
      className={`
        w-full px-3 py-2 border border-gray-300 rounded-lg 
        cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500
        ${className}
      `}
    />
  )
}
