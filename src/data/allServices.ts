import { AUTOMATABLE_SERVICES, type BaseService } from '../servicesConfig'
import { EXCEL_SERVICES, type ExcelService } from './excelServices'

export type KnowledgeService = {
  name: string
  description: string
  conditions: string[]
  requirements: string[]
  steps: string[]
  isAutomatable: boolean
  key?: string // present only for automatable ones
}

export const ALL_KNOWLEDGE_SERVICES: KnowledgeService[] = [
  ...AUTOMATABLE_SERVICES.map((s) => ({
    name: s.name,
    description: s.description,
    conditions: s.conditions,
    requirements: s.requirements || [],
    steps: s.steps,
    isAutomatable: true,
    key: s.key,
  })),
  ...EXCEL_SERVICES.map((s) => ({
    name: s.name,
    description: s.description,
    conditions: s.conditions,
    requirements: s.requirements,
    steps: s.steps,
    isAutomatable: false,
  })),
]

/**
 * Search across all services (automatable + Excel)
 * Returns top matches based on name and description
 */
export function findKnowledgeServices(query: string): KnowledgeService[] {
  const normalizedQuery = query.toLowerCase().trim()
  if (!normalizedQuery) return []

  const scored = ALL_KNOWLEDGE_SERVICES.map((service) => {
    const nameLower = service.name.toLowerCase()
    const descLower = service.description.toLowerCase()

    let score = 0

    // Exact name match gets highest score
    if (nameLower === normalizedQuery) {
      score += 100
    }
    // Name contains query
    else if (nameLower.includes(normalizedQuery)) {
      score += 50
    }
    // Query contains name (partial)
    else if (normalizedQuery.includes(nameLower)) {
      score += 30
    }

    // Description contains query
    if (descLower.includes(normalizedQuery)) {
      score += 10
    }

    // Word-by-word matching
    const queryWords = normalizedQuery.split(/\s+/)
    const nameWords = nameLower.split(/\s+/)
    const descWords = descLower.split(/\s+/)

    queryWords.forEach((qWord) => {
      if (nameWords.some((nWord) => nWord.includes(qWord) || qWord.includes(nWord))) {
        score += 5
      }
      if (descWords.some((dWord) => dWord.includes(qWord) || qWord.includes(dWord))) {
        score += 2
      }
    })

    // Bonus for automatable services if query suggests execution
    if (service.isAutomatable) {
      const executionKeywords = ['اطلب', 'أريد', 'أحتاج', 'نفذ', 'قدم', 'سجل']
      if (executionKeywords.some((keyword) => normalizedQuery.includes(keyword))) {
        score += 15
      }
    }

    return { service, score }
  })

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.service)
}

/**
 * Find an automatable service by key
 */
export function findAutomatableServiceByKey(key: string): KnowledgeService | undefined {
  return ALL_KNOWLEDGE_SERVICES.find((s) => s.isAutomatable && s.key === key)
}

