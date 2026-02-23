import { describe, it, expect } from 'vitest'
import { Lexer } from './lexer.js'

describe('Lexer', () => {
  it('should tokenize a simple function definition', () => {
    const source = `.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'DOT_FN', value: '.f' })
    expect(tokens[1]).toMatchObject({ type: 'IDENTIFIER', value: 'fib' })
    expect(tokens[2]).toMatchObject({ type: 'IDENTIFIER', value: 'n' })
    expect(tokens[3]).toMatchObject({ type: 'ARROW', value: '->' })
    expect(tokens[4]).toMatchObject({ type: 'IDENTIFIER', value: 'n' })
    expect(tokens[5]).toMatchObject({ type: 'NEWLINE' })
  })

  it('should tokenize TAB characters', () => {
    const source = `0\t0`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'NUMBER', value: '0' })
    expect(tokens[1]).toMatchObject({ type: 'TAB' })
    expect(tokens[2]).toMatchObject({ type: 'NUMBER', value: '0' })
  })

  it('should tokenize comments', () => {
    const source = `# this is a comment`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({
      type: 'COMMENT',
      value: 'this is a comment',
    })
  })

  it('should tokenize type definitions', () => {
    const source = `.t User
name\ts
age\tn
.
`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'DOT_TYPE', value: '.t' })
    expect(tokens[1]).toMatchObject({ type: 'IDENTIFIER', value: 'User' })
  })

  it('should tokenize object definitions', () => {
    const source = `.o User
name\t"hiro"
age\t22
active\ttrue
.
`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'DOT_OBJ', value: '.o' })
    expect(tokens[5]).toMatchObject({ type: 'STRING', value: 'hiro' })
    expect(tokens[9]).toMatchObject({ type: 'NUMBER', value: '22' })
    expect(tokens[13]).toMatchObject({ type: 'BOOL', value: 'true' })
  })

  it('should tokenize standalone dot as block end', () => {
    const source = `.f test
.
`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    const dotToken = tokens.find((t) => t.type === 'DOT')
    expect(dotToken).toBeDefined()
    expect(dotToken?.value).toBe('.')
  })

  it('should tokenize expressions with operators', () => {
    const source = `fib(n-1) + fib(n-2)`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    const types = tokens.map((t) => t.type)
    expect(types).toContain('IDENTIFIER')
    expect(types).toContain('LPAREN')
    expect(types).toContain('MINUS')
    expect(types).toContain('RPAREN')
    expect(types).toContain('PLUS')
  })

  it('should tokenize comparison operators', () => {
    const source = `1 == 2`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'NUMBER', value: '1' })
    expect(tokens[1]).toMatchObject({ type: 'EQ', value: '==' })
    expect(tokens[2]).toMatchObject({ type: 'NUMBER', value: '2' })
  })

  it('should tokenize all comparison operators', () => {
    const source = `== != < > <= >=`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    const types = tokens.map((t) => t.type)
    expect(types).toEqual(['EQ', 'NEQ', 'LT', 'GT', 'LTE', 'GTE', 'EOF'])
  })

  it('should distinguish <= from < followed by =', () => {
    const source = `<=`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'LTE', value: '<=' })
    expect(tokens[1]).toMatchObject({ type: 'EOF' })
  })

  it('should tokenize logical operators', () => {
    const source = `&& || !`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    const types = tokens.map((t) => t.type)
    expect(types).toEqual(['AND', 'OR', 'NOT', 'EOF'])
  })

  it('should distinguish ! from !=', () => {
    const source = `! !=`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'NOT', value: '!' })
    expect(tokens[1]).toMatchObject({ type: 'NEQ', value: '!=' })
  })

  it('should distinguish | from ||', () => {
    const source = `| ||`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    expect(tokens[0]).toMatchObject({ type: 'PIPE', value: '|' })
    expect(tokens[1]).toMatchObject({ type: 'OR', value: '||' })
  })

  it('should tokenize spread operator', () => {
    const source = `[x, ...xs]`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    const types = tokens.map((t) => t.type)
    expect(types).toEqual(['LBRACKET', 'IDENTIFIER', 'COMMA', 'SPREAD', 'IDENTIFIER', 'RBRACKET', 'EOF'])
  })

  it('should track line and column numbers', () => {
    const source = `a\tb
c\td`
    const lexer = new Lexer(source)
    const tokens = lexer.tokenize()

    // tokens: a(0), TAB(1), b(2), NEWLINE(3), c(4), TAB(5), d(6), EOF(7)
    expect(tokens[0]).toMatchObject({ line: 1, column: 1, value: 'a' })
    expect(tokens[4]).toMatchObject({ line: 2, column: 1, value: 'c' })
  })
})
