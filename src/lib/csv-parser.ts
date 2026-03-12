import Papa from 'papaparse'

export interface ParsedLead {
  first_name: string
  last_name?: string
  email: string
  company: string
  role: string
  website?: string
  linkedin_url?: string
}

export interface ParseResult {
  leads: ParsedLead[]
  errors: string[]
  totalRows: number
}

const REQUIRED_COLUMNS = ['email', 'company']
// Try aliases for first_name
const FIRST_NAME_ALIASES = ['first_name', 'firstname', 'first name', 'name']
const ROLE_ALIASES = ['role', 'title', 'job_title', 'position']

export function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) =>
        header.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: (results: Papa.ParseResult<Record<string, string>>) => {
        const errors: string[] = []
        const leads: ParsedLead[] = []

        const headers: string[] = (results.meta.fields ?? []) as string[]

        // Find first_name column
        const firstNameCol = FIRST_NAME_ALIASES.find((a) => headers.includes(a))
        const roleCol = ROLE_ALIASES.find((a) => headers.includes(a))

        const missing = REQUIRED_COLUMNS.filter((col) => !headers.includes(col))
        if (missing.length > 0 || !firstNameCol) {
          resolve({
            leads: [],
            errors: [
              `Missing required columns. Need: first_name (or name), email, company. Found: ${headers.join(', ')}`,
            ],
            totalRows: 0,
          })
          return
        }

        results.data.forEach((row, index) => {
          const rowNum = index + 2
          const firstName = row[firstNameCol]?.trim()
          const email = row['email']?.trim()
          const company = row['company']?.trim()

          if (!firstName) {
            errors.push(`Row ${rowNum}: missing first name`)
            return
          }
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push(`Row ${rowNum}: invalid email "${email}"`)
            return
          }
          if (!company) {
            errors.push(`Row ${rowNum}: missing company`)
            return
          }

          leads.push({
            first_name: firstName,
            last_name: row['last_name']?.trim() || undefined,
            email: email.toLowerCase(),
            company,
            role: (roleCol ? row[roleCol]?.trim() : '') || '',
            website: row['website']?.trim() || row['url']?.trim() || undefined,
            linkedin_url:
              row['linkedin_url']?.trim() || row['linkedin']?.trim() || undefined,
          })
        })

        resolve({ leads, errors, totalRows: results.data.length })
      },
      error: (error) => {
        resolve({ leads: [], errors: [error.message], totalRows: 0 })
      },
    })
  })
}

export function generateCSVTemplate(): string {
  const headers = [
    'first_name',
    'last_name',
    'email',
    'company',
    'role',
    'website',
    'linkedin_url',
  ]
  const examples = [
    'Alex,Chen,alex@finpay.io,FinPay,Head of Growth,https://finpay.io,https://linkedin.com/in/alexchen',
    'Maria,Torres,maria@paystack.com,PayStack,CEO,https://paystack.com,',
  ]
  return [headers.join(','), ...examples].join('\n')
}
