const LEFT_COLUMN_WIDTH = 16
const RIGHT_COLUMN_WIDTH = 48

export class Formatter {
  format(source: string): string {
    const lines = source.split('\n')
    const formattedLines: string[] = []

    for (const line of lines) {
      formattedLines.push(this.formatLine(line))
    }

    // Remove trailing empty lines but keep one newline at end
    while (
      formattedLines.length > 1 &&
      formattedLines[formattedLines.length - 1] === ''
    ) {
      formattedLines.pop()
    }

    return formattedLines.join('\n') + '\n'
  }

  private formatLine(line: string): string {
    // Remove trailing whitespace
    line = line.trimEnd()

    // Empty line
    if (line === '') {
      return ''
    }

    // Comment line (starts with #)
    if (line.trimStart().startsWith('#')) {
      return line.trimStart()
    }

    // Block keyword lines (.f, .t, .o, .a, etc.)
    if (this.isBlockKeywordLine(line)) {
      return this.normalizeSpaces(line)
    }

    // Block end (standalone .)
    if (line.trim() === '.') {
      return '.'
    }

    // Two-column format: convert spaces to TAB
    const normalized = this.normalizeToTwoColumn(line)
    return normalized
  }

  private isBlockKeywordLine(line: string): boolean {
    const trimmed = line.trimStart()
    return /^\.(f|fn|t|type|o|obj|a|as|alias)\b/.test(trimmed)
  }

  private normalizeSpaces(line: string): string {
    // Normalize multiple spaces to single space
    return line.replace(/\s+/g, ' ').trim()
  }

  private normalizeToTwoColumn(line: string): string {
    // Step 1: Convert 2+ spaces to TAB
    let normalized = line.replace(/ {2,}/g, '\t')

    // Step 2: Find TAB position
    const tabIndex = normalized.indexOf('\t')

    if (tabIndex === -1) {
      // No TAB found - might be a single-column line
      return line.trimEnd()
    }

    // Step 3: Split into left and right columns
    let left = normalized.substring(0, tabIndex)
    let right = normalized.substring(tabIndex + 1)

    // Step 4: Remove spaces after TAB
    right = right.replace(/^\s+/, '')

    // Step 5: Remove any additional TABs in right column (merge)
    right = right.replace(/\t+/g, ' ')

    // Step 6: Truncate if needed
    if (left.length > LEFT_COLUMN_WIDTH) {
      left = left.substring(0, LEFT_COLUMN_WIDTH)
    }
    if (right.length > RIGHT_COLUMN_WIDTH) {
      right = right.substring(0, RIGHT_COLUMN_WIDTH)
    }

    // Step 7: Trim both sides
    left = left.trimEnd()
    right = right.trim()

    return `${left}\t${right}`
  }

  // Validate that code conforms to format rules
  validate(source: string): ValidationResult {
    const errors: ValidationError[] = []
    const lines = source.split('\n')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]!
      const lineNum = i + 1

      // Skip empty lines and comments
      if (line.trim() === '' || line.trimStart().startsWith('#')) {
        continue
      }

      // Skip block keywords and block end
      if (this.isBlockKeywordLine(line) || line.trim() === '.') {
        continue
      }

      // Check for TAB
      if (!line.includes('\t')) {
        errors.push({
          line: lineNum,
          message: 'Line must contain TAB separator',
        })
        continue
      }

      // Check column widths
      const tabIndex = line.indexOf('\t')
      const left = line.substring(0, tabIndex)
      const right = line.substring(tabIndex + 1)

      if (left.length > LEFT_COLUMN_WIDTH) {
        errors.push({
          line: lineNum,
          message: `Left column exceeds ${LEFT_COLUMN_WIDTH} characters (${left.length})`,
        })
      }

      if (right.length > RIGHT_COLUMN_WIDTH) {
        errors.push({
          line: lineNum,
          message: `Right column exceeds ${RIGHT_COLUMN_WIDTH} characters (${right.length})`,
        })
      }

      // Check for space after TAB
      if (right.startsWith(' ')) {
        errors.push({
          line: lineNum,
          message: 'Space after TAB is not allowed',
        })
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }
}

export interface ValidationError {
  line: number
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}
