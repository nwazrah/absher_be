import XLSX from 'xlsx'
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export type ExcelService = {
  name: string
  description: string
  conditions: string[]
  requirements: string[]
  steps: string[]
}

function splitBulletPoints(text: string | undefined): string[] {
  if (!text) return []
  return text
    .split(/[•\n\r]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function convertExcelToJSON() {
  const excelPath = join(__dirname, '..', 'services.xlsx')
  const outputDir = join(__dirname, '..', 'src', 'data')
  const outputPath = join(outputDir, 'excelServices.json')

  console.log(`Reading Excel file from: ${excelPath}`)

  // Read the Excel file
  const workbook = XLSX.readFile(excelPath)
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]

  // Convert to JSON (first row as headers)
  const rawData: any[] = XLSX.utils.sheet_to_json(worksheet)

  console.log(`Found ${rawData.length} rows`)

  // Map to our type
  const services: ExcelService[] = rawData.map((row: any) => {
    const name = String(row['اسم الخدمة'] || row['name'] || '').trim()
    const description = String(row['وصف الخدمة'] || row['description'] || '').trim()
    const conditionsRaw = String(row['الشروط'] || row['conditions'] || '').trim()
    const requirementsRaw = String(row['المتطلبات'] || row['requirements'] || '').trim()
    const stepsRaw = String(row['الخطوات'] || row['steps'] || '').trim()

    return {
      name,
      description,
      conditions: splitBulletPoints(conditionsRaw),
      requirements: splitBulletPoints(requirementsRaw),
      steps: splitBulletPoints(stepsRaw),
    }
  })

  // Filter out empty services
  const validServices = services.filter((s) => s.name.length > 0)

  console.log(`Converted ${validServices.length} valid services`)

  // Ensure output directory exists
  mkdirSync(outputDir, { recursive: true })

  // Write JSON file (UTF-8, no ASCII escaping)
  writeFileSync(outputPath, JSON.stringify(validServices, null, 2), 'utf8')

  console.log(`✅ Successfully wrote ${validServices.length} services to: ${outputPath}`)
}

convertExcelToJSON()

