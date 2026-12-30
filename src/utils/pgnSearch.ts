import type { Definition } from '@canboat/ts-pgns'

const includesIgnoreCase = (value: unknown, searchLower: string): boolean =>
  value !== undefined && value !== null && String(value).toLowerCase().includes(searchLower)

export function pgnMatchesSearch(pgn: Definition, searchTerm: string): boolean {
  if (!searchTerm) {
    return true
  }

  const searchLower = searchTerm.toLowerCase()

  return (
    includesIgnoreCase(pgn.Description, searchLower) ||
    String(pgn.PGN).includes(searchTerm) ||
    includesIgnoreCase(pgn.Id, searchLower) ||
    includesIgnoreCase(pgn.Explanation, searchLower) ||
    (searchTerm.length > 2 &&
      Array.isArray(pgn.Fields) &&
      pgn.Fields.some(
        (field) => includesIgnoreCase(field?.Name, searchLower) || includesIgnoreCase(field?.Description, searchLower),
      ))
  )
}
