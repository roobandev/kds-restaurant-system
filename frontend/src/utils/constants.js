export const ORDER_SOURCES = [
  { value: 'DINE_IN', label: 'Dine In' },
  { value: 'PARCEL', label: 'Parcel' },
  { value: 'SWIGGY', label: 'Swiggy' },
  { value: 'ZOMATO', label: 'Zomato' },
]

export const SOURCE_BADGE_CLASS = {
  DINE_IN: 'badge-info',
  PARCEL: 'badge-warning',
  SWIGGY: 'badge-danger',
  ZOMATO: 'badge-success',
}

export const STATUS_LABELS = {
  RUNNING: 'Running',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  CAPTAIN: 'Captain / Waiter',
  KITCHEN: 'Kitchen Staff',
}

// Order age thresholds (in minutes) used to color the live timer on order cards.
export const TIMER_WARNING_MINUTES = 10
export const TIMER_CRITICAL_MINUTES = 20
