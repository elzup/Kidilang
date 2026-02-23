import { describe, it, expect } from 'vitest'
import { Lexer } from './lexer.js'
import { Parser } from './parser.js'

describe('Parser', () => {
  it('should parse a function definition', () => {
    const source = `.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.type).toBe('Program')
    expect(ast.body).toHaveLength(1)

    const fn = ast.body[0]
    expect(fn?.type).toBe('FunctionDef')
    if (fn?.type === 'FunctionDef') {
      expect(fn.name).toBe('fib')
      expect(fn.params).toEqual(['n'])
      expect(fn.returnType).toBe('n')
      expect(fn.cases).toHaveLength(3)
    }
  })

  it('should parse a type definition', () => {
    const source = `.t User
name\ts
age\tn
active\tb
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.body).toHaveLength(1)
    const typeDef = ast.body[0]
    expect(typeDef?.type).toBe('TypeDef')
    if (typeDef?.type === 'TypeDef') {
      expect(typeDef.name).toBe('User')
      expect(typeDef.fields).toHaveLength(3)
      expect(typeDef.fields[0]).toEqual({ name: 'name', fieldType: 's' })
      expect(typeDef.fields[1]).toEqual({ name: 'age', fieldType: 'n' })
      expect(typeDef.fields[2]).toEqual({ name: 'active', fieldType: 'b' })
    }
  })

  it('should parse an object definition', () => {
    const source = `.o User
name\t"hiro"
age\t22
active\ttrue
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.body).toHaveLength(1)
    const obj = ast.body[0]
    expect(obj?.type).toBe('ObjectDef')
    if (obj?.type === 'ObjectDef') {
      expect(obj.name).toBe('User')
      expect(obj.fields).toHaveLength(3)
      expect(obj.fields[0]?.name).toBe('name')
      expect(obj.fields[0]?.value).toEqual({ type: 'StringLiteral', value: 'hiro' })
      expect(obj.fields[1]?.value).toEqual({ type: 'NumberLiteral', value: 22 })
      expect(obj.fields[2]?.value).toEqual({ type: 'BoolLiteral', value: true })
    }
  })

  it('should parse an alias definition', () => {
    const source = `.a
ga\tgetArea
pd\tprocessData
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.body).toHaveLength(1)
    const alias = ast.body[0]
    expect(alias?.type).toBe('AliasDef')
    if (alias?.type === 'AliasDef') {
      expect(alias.aliases).toHaveLength(2)
      expect(alias.aliases[0]).toEqual({ short: 'ga', long: 'getArea' })
      expect(alias.aliases[1]).toEqual({ short: 'pd', long: 'processData' })
    }
  })

  it('should parse constants', () => {
    const source = `PI\t3.14
TAX\t1.1
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.body).toHaveLength(2)
    const pi = ast.body[0]
    expect(pi?.type).toBe('Constant')
    if (pi?.type === 'Constant') {
      expect(pi.name).toBe('PI')
      expect(pi.value).toEqual({ type: 'NumberLiteral', value: 3.14 })
    }
  })

  it('should parse binary expressions', () => {
    const source = `.f add n n -> n
a b\ta + b
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      expect(body?.type).toBe('BinaryExpr')
      if (body?.type === 'BinaryExpr') {
        expect(body.operator).toBe('+')
        expect(body.left).toEqual({ type: 'Identifier', name: 'a' })
        expect(body.right).toEqual({ type: 'Identifier', name: 'b' })
      }
    }
  })

  it('should parse function calls', () => {
    const source = `.f test n -> n
n\tfib(n-1)
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      expect(body?.type).toBe('CallExpr')
      if (body?.type === 'CallExpr') {
        expect(body.callee).toBe('fib')
        expect(body.args).toHaveLength(1)
      }
    }
  })

  it('should parse comparison expressions', () => {
    const source = `.f isPositive n -> b
n\tn > 0
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      expect(body?.type).toBe('BinaryExpr')
      if (body?.type === 'BinaryExpr') {
        expect(body.operator).toBe('>')
        expect(body.left).toEqual({ type: 'Identifier', name: 'n' })
        expect(body.right).toEqual({ type: 'NumberLiteral', value: 0 })
      }
    }
  })

  it('should give arithmetic higher precedence than comparison', () => {
    const source = `.f test n n -> b
a b\ta + 1 == b * 2
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      expect(body?.type).toBe('BinaryExpr')
      if (body?.type === 'BinaryExpr') {
        expect(body.operator).toBe('==')
        expect(body.left.type).toBe('BinaryExpr')
        if (body.left.type === 'BinaryExpr') {
          expect(body.left.operator).toBe('+')
        }
        expect(body.right.type).toBe('BinaryExpr')
        if (body.right.type === 'BinaryExpr') {
          expect(body.right.operator).toBe('*')
        }
      }
    }
  })

  it('should parse logical expressions with correct precedence', () => {
    const source = `.f test n -> b
n\tn > 0 && n < 10 || n == 99
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      // || is top-level (lowest precedence)
      expect(body?.type).toBe('BinaryExpr')
      if (body?.type === 'BinaryExpr') {
        expect(body.operator).toBe('||')
        // left side should be && expression
        expect(body.left.type).toBe('BinaryExpr')
        if (body.left.type === 'BinaryExpr') {
          expect(body.left.operator).toBe('&&')
        }
      }
    }
  })

  it('should parse not expression', () => {
    const source = `.f test b -> b
x\t!x
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      const body = fn.cases[0]?.body
      expect(body?.type).toBe('UnaryExpr')
      if (body?.type === 'UnaryExpr') {
        expect(body.operator).toBe('!')
        expect(body.operand).toEqual({ type: 'Identifier', name: 'x' })
      }
    }
  })

  it('should parse guard conditions', () => {
    const source = `.f abs n -> n
n | n >= 0\tn
n\t0 - n
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    const fn = ast.body[0]
    if (fn?.type === 'FunctionDef') {
      expect(fn.cases).toHaveLength(2)
      // First case has guard
      const case0 = fn.cases[0]!
      expect(case0.guard).toBeDefined()
      if (case0.guard?.type === 'BinaryExpr') {
        expect(case0.guard.operator).toBe('>=')
      }
      // Second case has no guard
      expect(fn.cases[1]!.guard).toBeUndefined()
    }
  })

  it('should parse a complete program', () => {
    const source = `# constants
PI\t3.14

# type
.t User
name\ts
age\tn
.

# function
.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`
    const lexer = new Lexer(source)
    const parser = new Parser(lexer.tokenize())
    const ast = parser.parse()

    expect(ast.body).toHaveLength(3)
    expect(ast.body[0]?.type).toBe('Constant')
    expect(ast.body[1]?.type).toBe('TypeDef')
    expect(ast.body[2]?.type).toBe('FunctionDef')
  })
})
