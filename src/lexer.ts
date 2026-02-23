import { Token, TokenType, createToken } from './token.js'

export class Lexer {
  private source: string
  private pos: number = 0
  private line: number = 1
  private column: number = 1

  constructor(source: string) {
    this.source = source
  }

  private peek(offset: number = 0): string {
    return this.source[this.pos + offset] ?? ''
  }

  private advance(): string {
    const char = this.source[this.pos] ?? ''
    this.pos++
    if (char === '\n') {
      this.line++
      this.column = 1
    } else {
      this.column++
    }
    return char
  }

  private isAtEnd(): boolean {
    return this.pos >= this.source.length
  }

  private isDigit(char: string): boolean {
    return char >= '0' && char <= '9'
  }

  private isAlpha(char: string): boolean {
    return (
      (char >= 'a' && char <= 'z') ||
      (char >= 'A' && char <= 'Z') ||
      char === '_'
    )
  }

  private isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char)
  }

  private skipSpaces(): void {
    while (this.peek() === ' ') {
      this.advance()
    }
  }

  private readNumber(): Token {
    const startColumn = this.column
    let value = ''

    while (this.isDigit(this.peek()) || this.peek() === '.') {
      value += this.advance()
    }

    return createToken('NUMBER', value, this.line, startColumn)
  }

  private readString(): Token {
    const startColumn = this.column
    const quote = this.advance() // consume opening quote
    let value = ''

    while (!this.isAtEnd() && this.peek() !== quote) {
      if (this.peek() === '\\') {
        this.advance()
        value += this.advance()
      } else {
        value += this.advance()
      }
    }

    this.advance() // consume closing quote
    return createToken('STRING', value, this.line, startColumn)
  }

  private readIdentifierOrKeyword(): Token {
    const startColumn = this.column
    let value = ''

    while (this.isAlphaNumeric(this.peek())) {
      value += this.advance()
    }

    if (value === 'true' || value === 'false') {
      return createToken('BOOL', value, this.line, startColumn)
    }

    return createToken('IDENTIFIER', value, this.line, startColumn)
  }

  private readDotKeyword(): Token {
    const startColumn = this.column
    this.advance() // consume '.'

    // Check for standalone dot (block end)
    if (
      this.isAtEnd() ||
      this.peek() === '\n' ||
      this.peek() === '\t' ||
      this.peek() === ' '
    ) {
      return createToken('DOT', '.', this.line, startColumn)
    }

    let keyword = ''
    while (this.isAlpha(this.peek())) {
      keyword += this.advance()
    }

    // Skip space after keyword if present
    this.skipSpaces()

    const keywordMap: Record<string, TokenType> = {
      fn: 'DOT_FN',
      f: 'DOT_FN',
      type: 'DOT_TYPE',
      t: 'DOT_TYPE',
      obj: 'DOT_OBJ',
      o: 'DOT_OBJ',
      alias: 'DOT_ALIAS',
      a: 'DOT_ALIAS',
      as: 'DOT_ALIAS',
    }

    const tokenType = keywordMap[keyword]
    if (tokenType) {
      return createToken(tokenType, '.' + keyword, this.line, startColumn)
    }

    return createToken('DOT', '.', this.line, startColumn)
  }

  private readComment(): Token {
    const startColumn = this.column
    let value = ''

    this.advance() // consume '#'
    while (!this.isAtEnd() && this.peek() !== '\n') {
      value += this.advance()
    }

    return createToken('COMMENT', value.trim(), this.line, startColumn)
  }

  tokenize(): Token[] {
    const tokens: Token[] = []

    while (!this.isAtEnd()) {
      const char = this.peek()

      if (char === ' ') {
        this.skipSpaces()
        continue
      }

      if (char === '\t') {
        tokens.push(createToken('TAB', '\t', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '\n') {
        tokens.push(createToken('NEWLINE', '\n', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '#') {
        tokens.push(this.readComment())
        continue
      }

      if (char === '.' && this.peek(1) === '.' && this.peek(2) === '.') {
        tokens.push(createToken('SPREAD', '...', this.line, this.column))
        this.advance()
        this.advance()
        this.advance()
        continue
      }

      if (char === '.') {
        tokens.push(this.readDotKeyword())
        continue
      }

      if (char === '-' && this.peek(1) === '>') {
        tokens.push(createToken('ARROW', '->', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '(') {
        tokens.push(createToken('LPAREN', '(', this.line, this.column))
        this.advance()
        continue
      }

      if (char === ')') {
        tokens.push(createToken('RPAREN', ')', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '[') {
        tokens.push(createToken('LBRACKET', '[', this.line, this.column))
        this.advance()
        continue
      }

      if (char === ']') {
        tokens.push(createToken('RBRACKET', ']', this.line, this.column))
        this.advance()
        continue
      }

      if (char === ',') {
        tokens.push(createToken('COMMA', ',', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '+') {
        tokens.push(createToken('PLUS', '+', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '-') {
        tokens.push(createToken('MINUS', '-', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '*') {
        tokens.push(createToken('STAR', '*', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '/') {
        tokens.push(createToken('SLASH', '/', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '=' && this.peek(1) === '=') {
        tokens.push(createToken('EQ', '==', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '!' && this.peek(1) === '=') {
        tokens.push(createToken('NEQ', '!=', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '!') {
        tokens.push(createToken('NOT', '!', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '&' && this.peek(1) === '&') {
        tokens.push(createToken('AND', '&&', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '|' && this.peek(1) === '|') {
        tokens.push(createToken('OR', '||', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '|') {
        tokens.push(createToken('PIPE', '|', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '<' && this.peek(1) === '=') {
        tokens.push(createToken('LTE', '<=', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '>' && this.peek(1) === '=') {
        tokens.push(createToken('GTE', '>=', this.line, this.column))
        this.advance()
        this.advance()
        continue
      }

      if (char === '<') {
        tokens.push(createToken('LT', '<', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '>') {
        tokens.push(createToken('GT', '>', this.line, this.column))
        this.advance()
        continue
      }

      if (char === '"' || char === "'") {
        tokens.push(this.readString())
        continue
      }

      if (this.isDigit(char)) {
        tokens.push(this.readNumber())
        continue
      }

      if (this.isAlpha(char)) {
        tokens.push(this.readIdentifierOrKeyword())
        continue
      }

      // Unknown character - skip
      this.advance()
    }

    tokens.push(createToken('EOF', '', this.line, this.column))
    return tokens
  }
}
