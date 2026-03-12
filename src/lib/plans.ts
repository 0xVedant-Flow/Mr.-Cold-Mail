export const PLAN_LIMITS = {
  free:   { leads: 5,    seats: 1, scraping: true,  variants: 1, templates: false, price: 0 },
  solo:   { leads: 75,   seats: 1, scraping: false, variants: 1, templates: false, price: 17 },
  pro:    { leads: 300,  seats: 1, scraping: true,  variants: 2, templates: true,  price: 29 },
  agency: { leads: 2000, seats: 5, scraping: true,  variants: 3, templates: true,  price: 69 },
} as const

export type PlanKey = keyof typeof PLAN_LIMITS

export function canGenerateMore(profile: { plan: string; leads_used: number; leads_limit: number }): boolean {
  return profile.leads_used < profile.leads_limit
}

export function getRemainingLeads(profile: { leads_used: number; leads_limit: number }): number {
  return Math.max(0, profile.leads_limit - profile.leads_used)
}

export function hasScraping(plan: string): boolean {
  return PLAN_LIMITS[plan as PlanKey]?.scraping ?? false
}

export function getPlanDisplayName(plan: string): string {
  const names: Record<string, string> = {
    free:   'Free',
    solo:   'Solo',
    pro:    'Pro',
    agency: 'Agency',
  }
  return names[plan] ?? 'Free'
}

export function getPlanLeadLimit(plan: string): number {
  return PLAN_LIMITS[plan as PlanKey]?.leads ?? 5
}
