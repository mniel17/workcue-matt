export interface User {
  id: string
  email?: string
  role: 'default' | 'admin' | 'org_owner'
  display_name?: string
  created_at: string
}

export interface Profile {
  id: string
  role: 'default' | 'admin' | 'org_owner'
  display_name?: string
  preferred_enter_ritual_id?: string
  preferred_exit_ritual_id?: string
  organization_id?: string
  organization_role?: 'admin' | 'supervisor' | 'member' | 'owner'
  push_subscription?: {
    endpoint: string
    keys: {
      p256dh: string
      auth: string
    }
  } | null
  created_at: string
  updated_at: string
}

export interface Ritual {
  id: string
  owner_id: string
  kind: 'enter' | 'exit'
  title: string
  instructions: string
  duration_seconds: number
  is_default: boolean
  category?: string
  role_filter?: string[]
  tags?: string[]
  usage_count?: number
  created_at: string
  updated_at: string
}

export interface Transition {
  id: string
  user_id: string
  ritual_id?: string
  kind: 'enter' | 'exit'
  completed_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  ritual_id?: string
  hour?: number
  minute?: number
  days_of_week: number[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AdminMetrics {
  activeUsers: {
    active_users: number
    total_users: number
  }
  transitionsPerDay: Array<{
    date: string
    enter_count: number
    exit_count: number
    total_count: number
  }>
  avgTransitions: {
    avg_transitions: number
  }
  retention: {
    current_week_users: number
    previous_week_users: number
    retention_rate: number
  }
}

export interface QueuedTransition {
  id: string
  user_id: string
  ritual_id?: string
  kind: 'enter' | 'exit'
  completed_at: string
  synced: boolean
}

export interface Organization {
  id: string
  name: string
  code: string
  created_by: string
  supervisor_id?: string
  created_at: string
  updated_at: string
}

export interface OrganizationMember {
  user_id: string
  display_name?: string
  role: string
  organization_role?: string
  joined_at: string
}

export interface OrganizationAnalytics {
  total_members: number
  active_members_7d: number
  total_transitions_7d: number
  avg_transitions_per_member: number
}

export interface MemberAnalytics {
  total_transitions: number
  transitions_7d: number
  last_activity: string | null
  preferred_enter_ritual: string | null
  preferred_exit_ritual: string | null
}

export interface OrganizationAnalyticsDaily {
  date: string
  total_enter_transitions: number
  total_exit_transitions: number
  unique_active_members: number
  avg_ritual_duration_seconds: number
  most_popular_enter_ritual_title: string | null
  most_popular_exit_ritual_title: string | null
}

export interface MemberAnalyticsDaily {
  user_id: string
  display_name: string | null
  date: string
  enter_transitions: number
  exit_transitions: number
  total_ritual_time_seconds: number
  enter_ritual_titles: string[]
  exit_ritual_titles: string[]
}

export interface RitualUsageStats {
  ritual_id: string
  ritual_title: string
  ritual_kind: 'enter' | 'exit'
  usage_count: number
  unique_users: number
  avg_duration_seconds: number
}

export interface FavoriteRitual {
  id: string
  user_id: string
  ritual_id: string
  created_at: string
}

export type RitualKind = 'enter' | 'exit'
export type UserRole = 'default' | 'admin' | 'org_owner'
export type OrganizationRole = 'admin' | 'supervisor' | 'member' | 'owner'
export type RitualCategory = 'Breathing' | 'Body Awareness' | 'Visualization' | 'Affirmations' | 'Gratitude' | 'Movement' | 'Intention Setting' | 'Reflection'
export type RoleFilter = 'student' | 'nurse'

export interface BreathingPattern {
  inhale: number // seconds
  hold?: number // seconds
  exhale: number // seconds
  holdExhale?: number // seconds (hold after exhale)
  cycles?: number // number of cycles, if specified
}

export interface UserStreak {
  current_streak: number // consecutive days
  longest_streak: number // all-time longest streak
  last_activity_date: string | null // ISO date string
}

export interface UserDashboardStats {
  streak: UserStreak
  total_time_seconds: number // sum of all ritual durations
  total_transitions: number
  weekly_stats: Array<{
    date: string // ISO date string
    count: number
    enter_count: number
    exit_count: number
  }>
  monthly_stats: {
    total_transitions: number
    enter_count: number
    exit_count: number
    total_time_seconds: number
  }
  transition_breakdown: {
    enter_count: number
    exit_count: number
    enter_percentage: number
    exit_percentage: number
  }
  most_used_rituals: Array<{
    ritual_id: string
    ritual_title: string
    ritual_kind: 'enter' | 'exit'
    usage_count: number
  }>
  recent_activity: Array<{
    id: string
    ritual_id?: string
    ritual_title?: string
    ritual_kind: 'enter' | 'exit'
    completed_at: string
  }>
}

