import { Token, TokenType } from './token.js'
import {
  Program,
  FunctionDef,
  TypeDef,
  ObjectDef,
  AliasDef,
  Constant,
  PatternCase,
  Expression,
} from './ast.js'

export class Parser {
  private tokens: Token[]
  private pos: number = 0

  constructor(tokens: Token[]) {
    this.tokens = tokens
  }

  private peek(offset: number = 0): Token {
    return this.tokens[this.pos + offset] ?? { type: 'EOF', value: '', line: 0, column: 0 }
  }

  private advance(): Token {
    return this.tokens[this.pos++] ?? { type: 'EOF', value: '', line: 0, column: 0 }
  }

  private check(type: TokenType): boolean {
    return this.peek().type === type
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance()
        return true
      }
    }
    return false
  }

  private expect(type: TokenType, message: string): Token {
    if (this.check(type)) {
      return this.advance()
    }
    throw new Error(`${message} at line ${this.peek().line}, column ${this.peek().column}. Got ${this.peek().type}`)
  }

  private skipNewlines(): void {
    while (this.match('NEWLINE')) {
      // skip
    }
  }

  private skipComments(): void {
    while (this.match('COMMENT', 'NEWLINE')) {
      // skip
    }
  }

  parse(): Program {
    const body: Program['body'] = []

    this.skipComments()

    while (!this.check('EOF')) {
      const node = this.parseTopLevel()
      if (node) {
        body.push(node)
      }
      this.skipComments()
    }

    return { type: 'Program', body }
  }

  private parseTopLevel(): Program['body'][number] | null {
    if (this.check('DOT_FN')) {
      return this.parseFunctionDef()
    }
    if (this.check('DOT_TYPE')) {
      return this.parseTypeDef()
    }
    if (this.check('DOT_OBJ')) {
      return this.parseObjectDef()
    }
    if (this.check('DOT_ALIAS')) {
      return this.parseAliasDef()
    }
    if (this.check('IDENTIFIER')) {
      return this.parseConstant()
    }
    // Skip unknown tokens
    this.advance()
    return null
  }

  private parseFunctionDef(): FunctionDef {
    this.advance() // consume .f/.fn
    const name = this.expect('IDENTIFIER', 'Expected function name').value

    // Parse type signature: n n -> n
    // Collect all identifiers until ARROW
    const typeTokens: string[] = []
    while (this.check('IDENTIFIER')) {
      typeTokens.push(this.advance().value)
      if (this.check('ARROW')) break
    }

    this.expect('ARROW', 'Expected -> in function signature')

    // All but last are params, but we also need to read return type
    const params = typeTokens
    const returnType = this.expect('IDENTIFIER', 'Expected return type').value

    this.skipNewlines()

    // Parse pattern cases
    const cases: PatternCase[] = []
    while (!this.check('DOT') && !this.check('EOF')) {
      const patternCase = this.parsePatternCase()
      if (patternCase) {
        cases.push(patternCase)
      }
      this.skipNewlines()
    }

    this.expect('DOT', 'Expected . to end function block')

    return {
      type: 'FunctionDef',
      name,
      params,
      returnType,
      cases,
    }
  }

  private parsePatternCase(): PatternCase | null {
    if (this.check('DOT') || this.check('EOF') || this.check('NEWLINE')) {
      return null
    }

    // Parse left side (pattern) until PIPE or TAB
    const pattern: Expression[] = []
    while (!this.check('TAB') && !this.check('PIPE') && !this.check('NEWLINE') && !this.check('EOF')) {
      pattern.push(this.parseExpression())
    }

    // Parse optional guard condition
    let guard: Expression | undefined
    if (this.check('PIPE')) {
      this.advance() // consume |
      guard = this.parseExpression()
    }

    this.expect('TAB', 'Expected TAB separator')

    // Parse right side (body expression)
    const body = this.parseExpression()

    return {
      type: 'PatternCase',
      pattern,
      guard,
      body,
    }
  }

  private parseTypeDef(): TypeDef {
    this.advance() // consume .t/.type
    const name = this.expect('IDENTIFIER', 'Expected type name').value

    this.skipNewlines()

    const fields: TypeDef['fields'] = []
    while (!this.check('DOT') && !this.check('EOF')) {
      if (this.check('IDENTIFIER')) {
        const fieldName = this.advance().value
        this.expect('TAB', 'Expected TAB separator')
        const fieldType = this.expect('IDENTIFIER', 'Expected field type').value
        fields.push({ name: fieldName, fieldType })
      }
      this.skipNewlines()
    }

    this.expect('DOT', 'Expected . to end type block')

    return {
      type: 'TypeDef',
      name,
      fields,
    }
  }

  private parseObjectDef(): ObjectDef {
    this.advance() // consume .o/.obj
    const name = this.expect('IDENTIFIER', 'Expected object name').value

    this.skipNewlines()

    const fields: ObjectDef['fields'] = []
    while (!this.check('DOT') && !this.check('EOF')) {
      if (this.check('IDENTIFIER')) {
        const fieldName = this.advance().value
        this.expect('TAB', 'Expected TAB separator')
        const value = this.parseExpression()
        fields.push({ name: fieldName, value })
      }
      this.skipNewlines()
    }

    this.expect('DOT', 'Expected . to end object block')

    return {
      type: 'ObjectDef',
      name,
      fields,
    }
  }

  private parseAliasDef(): AliasDef {
    this.advance() // consume .a/.alias
    this.skipNewlines()

    const aliases: AliasDef['aliases'] = []
    while (!this.check('DOT') && !this.check('EOF')) {
      if (this.check('IDENTIFIER')) {
        const short = this.advance().value
        this.expect('TAB', 'Expected TAB separator')
        const long = this.expect('IDENTIFIER', 'Expected alias target').value
        aliases.push({ short, long })
      }
      this.skipNewlines()
    }

    this.expect('DOT', 'Expected . to end alias block')

    return {
      type: 'AliasDef',
      aliases,
    }
  }

  private parseConstant(): Constant {
    const name = this.advance().value // identifier
    this.expect('TAB', 'Expected TAB separator')
    const value = this.parseExpression()

    return {
      type: 'Constant',
      name,
      value,
    }
  }

  private parseExpression(): Expression {
    return this.parseLogicalOr()
  }

  private parseLogicalOr(): Expression {
    let left = this.parseLogicalAnd()

    while (this.check('OR')) {
      const operator = this.advance().value as '||'
      const right = this.parseLogicalAnd()
      left = {
        type: 'BinaryExpr',
        operator,
        left,
        right,
      }
    }

    return left
  }

  private parseLogicalAnd(): Expression {
    let left = this.parseComparison()

    while (this.check('AND')) {
      const operator = this.advance().value as '&&'
      const right = this.parseComparison()
      left = {
        type: 'BinaryExpr',
        operator,
        left,
        right,
      }
    }

    return left
  }

  private parseComparison(): Expression {
    let left = this.parseAdditive()

    while (
      this.check('EQ') ||
      this.check('NEQ') ||
      this.check('LT') ||
      this.check('GT') ||
      this.check('LTE') ||
      this.check('GTE')
    ) {
      const operator = this.advance().value as '==' | '!=' | '<' | '>' | '<=' | '>='
      const right = this.parseAdditive()
      left = {
        type: 'BinaryExpr',
        operator,
        left,
        right,
      }
    }

    return left
  }

  private parseAdditive(): Expression {
    let left = this.parseMultiplicative()

    while (this.check('PLUS') || this.check('MINUS')) {
      const operator = this.advance().value as '+' | '-'
      const right = this.parseMultiplicative()
      left = {
        type: 'BinaryExpr',
        operator,
        left,
        right,
      }
    }

    return left
  }

  private parseMultiplicative(): Expression {
    let left = this.parseUnary()

    while (this.check('STAR') || this.check('SLASH')) {
      const operator = this.advance().value as '*' | '/'
      const right = this.parseUnary()
      left = {
        type: 'BinaryExpr',
        operator,
        left,
        right,
      }
    }

    return left
  }

  private parseUnary(): Expression {
    if (this.check('NOT')) {
      this.advance()
      const operand = this.parseUnary()
      return {
        type: 'UnaryExpr',
        operator: '!',
        operand,
      }
    }
    if (this.check('MINUS')) {
      this.advance()
      const expr = this.parseUnary()
      return {
        type: 'BinaryExpr',
        operator: '-',
        left: { type: 'NumberLiteral', value: 0 },
        right: expr,
      }
    }
    return this.parseCall()
  }

  private parseCall(): Expression {
    let expr = this.parsePrimary()

    if (expr.type === 'Identifier' && this.check('LPAREN')) {
      this.advance() // consume (
      const args: Expression[] = []

      if (!this.check('RPAREN')) {
        args.push(this.parseExpression())
        while (this.match('COMMA')) {
          args.push(this.parseExpression())
        }
      }

      this.expect('RPAREN', 'Expected ) after function arguments')

      return {
        type: 'CallExpr',
        callee: expr.name,
        args,
      }
    }

    return expr
  }

  private parsePrimary(): Expression {
    if (this.check('NUMBER')) {
      const value = parseFloat(this.advance().value)
      return { type: 'NumberLiteral', value }
    }

    if (this.check('STRING')) {
      const value = this.advance().value
      return { type: 'StringLiteral', value }
    }

    if (this.check('BOOL')) {
      const value = this.advance().value === 'true'
      return { type: 'BoolLiteral', value }
    }

    if (this.check('IDENTIFIER')) {
      const name = this.advance().value
      return { type: 'Identifier', name }
    }

    if (this.check('LPAREN')) {
      this.advance() // consume (
      const elements: Expression[] = []

      if (!this.check('RPAREN')) {
        elements.push(this.parseExpression())
        while (this.match('COMMA')) {
          elements.push(this.parseExpression())
        }
      }

      this.expect('RPAREN', 'Expected )')

      // Single element = grouped expression, multiple = tuple
      if (elements.length === 1) {
        return elements[0]!
      }
      return { type: 'TupleExpr', elements }
    }

    if (this.check('LBRACKET')) {
      this.advance() // consume [
      const elements: Expression[] = []

      if (!this.check('RBRACKET')) {
        elements.push(this.parseArrayElement())
        while (this.match('COMMA')) {
          elements.push(this.parseArrayElement())
        }
      }

      this.expect('RBRACKET', 'Expected ]')
      return { type: 'ArrayExpr', elements }
    }

    throw new Error(`Unexpected token: ${this.peek().type} at line ${this.peek().line}`)
  }

  private parseArrayElement(): Expression {
    if (this.check('SPREAD')) {
      this.advance() // consume ...
      const name = this.expect('IDENTIFIER', 'Expected identifier after ...').value
      return { type: 'SpreadElement', name }
    }
    return this.parseExpression()
  }
}
