import excelServicesData from './excelServices.json'

export type ExcelService = {
  name: string
  description: string
  conditions: string[]
  requirements: string[]
  steps: string[]
}

export const EXCEL_SERVICES: ExcelService[] = excelServicesData as ExcelService[]

/**
 * Simple fuzzy search on service name and description
 * Returns top 3 matching services
 */
export function findExcelServices(query: string): ExcelService[] {
  const normalizedQuery = query.toLowerCase().trim()
  if (!normalizedQuery) return []

  const scored = EXCEL_SERVICES.map((service) => {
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

    return { service, score }
  })

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.service)
}

