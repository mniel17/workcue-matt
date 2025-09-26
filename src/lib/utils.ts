import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converts a UTC timestamp to the user's local date string
 * This ensures analytics show the correct date based on the user's timezone
 */
export function utcToLocalDate(utcTimestamp: string): string {
  const utcDate = new Date(utcTimestamp)
  // Use the user's local timezone to get the correct date
  const year = utcDate.getFullYear()
  const month = String(utcDate.getMonth() + 1).padStart(2, '0')
  const day = String(utcDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Creates a date range array from start to end date (inclusive)
 * Useful for ensuring all days in a range are represented in analytics
 */
export function createDateRange(startDate: string, endDate: string): string[] {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const dateRange: string[] = []
  
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    dateRange.push(dateStr)
  }
  
  return dateRange
}

