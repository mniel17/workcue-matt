/**
 * Timezone utilities for handling user timezones in reminders
 */

/**
 * Get the user's timezone offset in minutes
 */
export function getUserTimezoneOffset(): number {
  return new Date().getTimezoneOffset()
}

/**
 * Get the user's timezone identifier (e.g., "America/New_York")
 */
export function getUserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

/**
 * Convert user's local time to UTC for storage
 * @param localHour - Hour in user's timezone (0-23)
 * @param localMinute - Minute in user's timezone (0-59)
 * @returns Object with UTC hour and minute
 */
export function localTimeToUTC(localHour: number, localMinute: number): { utcHour: number; utcMinute: number } {
  const now = new Date()
  const localDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), localHour, localMinute)
  
  // Get UTC time
  const utcHour = localDate.getUTCHours()
  const utcMinute = localDate.getUTCMinutes()
  
  return { utcHour, utcMinute }
}

/**
 * Convert UTC time back to user's local time for display
 * @param utcHour - Hour in UTC (0-23)
 * @param utcMinute - Minute in UTC (0-59)
 * @returns Object with local hour and minute
 */
export function utcTimeToLocal(utcHour: number, utcMinute: number): { localHour: number; localMinute: number } {
  const now = new Date()
  const utcDate = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), utcHour, utcMinute))
  
  // Get local time
  const localHour = utcDate.getHours()
  const localMinute = utcDate.getMinutes()
  
  return { localHour, localMinute }
}

/**
 * Format time for display with timezone info
 */
export function formatTimeWithTimezone(hour: number, minute: number): string {
  const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
  const timezone = getUserTimezone()
  return `${time} (${timezone})`
}







