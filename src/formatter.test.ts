import { describe, it, expect } from 'vitest'
import { Formatter } from './formatter.js'

describe('Formatter', () => {
  const fmt = new Formatter()

  describe('format', () => {
    it('should convert 2+ spaces to TAB', () => {
      const input = `a  b`
      const output = fmt.format(input)
      expect(output).toBe('a\tb\n')
    })

    it('should remove spaces after TAB', () => {
      const input = `a\t   b`
      const output = fmt.format(input)
      expect(output).toBe('a\tb\n')
    })

    it('should preserve TAB separators', () => {
      const input = `name\t"hiro"`
      const output = fmt.format(input)
      expect(output).toBe('name\t"hiro"\n')
    })

    it('should normalize block keyword lines', () => {
      const input = `.f   fib   n  ->  n`
      const output = fmt.format(input)
      expect(output).toBe('.f fib n -> n\n')
    })

    it('should handle standalone dot', () => {
      const input = `  .  `
      const output = fmt.format(input)
      expect(output).toBe('.\n')
    })

    it('should preserve comments', () => {
      const input = `  # this is a comment`
      const output = fmt.format(input)
      expect(output).toBe('# this is a comment\n')
    })

    it('should remove trailing whitespace', () => {
      const input = `name\t"value"   `
      const output = fmt.format(input)
      expect(output).toBe('name\t"value"\n')
    })

    it('should format a complete function', () => {
      const input = `.f  fib  n -> n
0  0
1  1
n  fib(n-1) + fib(n-2)
.
`
      const output = fmt.format(input)
      expect(output).toBe(`.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`)
    })

    it('should format an object definition', () => {
      const input = `.o User
name  "hiro"
age  22
.
`
      const output = fmt.format(input)
      expect(output).toBe(`.o User
name\t"hiro"
age\t22
.
`)
    })

    it('should handle empty lines', () => {
      const input = `PI\t3.14

.f test n -> n
n\tn
.
`
      const output = fmt.format(input)
      expect(output).toContain('\n\n')
    })
  })

  describe('validate', () => {
    it('should pass valid code', () => {
      const source = `.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`
      const result = fmt.validate(source)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should detect missing TAB', () => {
      const source = `name value`
      const result = fmt.validate(source)
      expect(result.valid).toBe(false)
      expect(result.errors[0]?.message).toContain('TAB')
    })

    it('should detect space after TAB', () => {
      const source = `name\t value`
      const result = fmt.validate(source)
      expect(result.valid).toBe(false)
      expect(result.errors[0]?.message).toContain('Space after TAB')
    })

    it('should detect left column overflow', () => {
      const source = `thisIsAVeryLongIdentifierName\tvalue`
      const result = fmt.validate(source)
      expect(result.valid).toBe(false)
      expect(result.errors[0]?.message).toContain('Left column exceeds')
    })

    it('should detect right column overflow', () => {
      const longValue =
        'a'.repeat(50) // 50 chars > 48 max
      const source = `name\t${longValue}`
      const result = fmt.validate(source)
      expect(result.valid).toBe(false)
      expect(result.errors[0]?.message).toContain('Right column exceeds')
    })

    it('should skip comments and empty lines', () => {
      const source = `# comment without TAB

PI\t3.14
`
      const result = fmt.validate(source)
      expect(result.valid).toBe(true)
    })

    it('should skip block keyword lines', () => {
      const source = `.f fib n -> n
0\t0
.
`
      const result = fmt.validate(source)
      expect(result.valid).toBe(true)
    })
  })
})
