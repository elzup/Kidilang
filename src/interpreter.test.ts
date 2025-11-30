import { describe, it, expect } from 'vitest'
import { Lexer } from './lexer.js'
import { Parser } from './parser.js'
import { Interpreter } from './interpreter.js'

function run(source: string): Interpreter {
  const lexer = new Lexer(source)
  const parser = new Parser(lexer.tokenize())
  const ast = parser.parse()
  const interpreter = new Interpreter()
  interpreter.interpret(ast)
  return interpreter
}

describe('Interpreter', () => {
  it('should evaluate constants', () => {
    const interpreter = run(`PI\t3.14
TAX\t1.1
`)
    expect(interpreter.getConstant('PI')).toBe(3.14)
    expect(interpreter.getConstant('TAX')).toBe(1.1)
  })

  it('should evaluate objects', () => {
    const interpreter = run(`.o User
name\t"hiro"
age\t22
active\ttrue
.
`)
    const user = interpreter.getObject('User')
    expect(user).toEqual({
      name: 'hiro',
      age: 22,
      active: true,
    })
  })

  it('should call simple functions', () => {
    const interpreter = run(`.f add n n -> n
a b\ta + b
.
`)
    expect(interpreter.call('add', [1, 2])).toBe(3)
    expect(interpreter.call('add', [10, 20])).toBe(30)
  })

  it('should handle pattern matching with literals', () => {
    const interpreter = run(`.f isZero n -> b
0\ttrue
n\tfalse
.
`)
    expect(interpreter.call('isZero', [0])).toBe(true)
    expect(interpreter.call('isZero', [1])).toBe(false)
    expect(interpreter.call('isZero', [42])).toBe(false)
  })

  it('should calculate fibonacci', () => {
    const interpreter = run(`.f fib n -> n
0\t0
1\t1
n\tfib(n-1) + fib(n-2)
.
`)
    expect(interpreter.call('fib', [0])).toBe(0)
    expect(interpreter.call('fib', [1])).toBe(1)
    expect(interpreter.call('fib', [2])).toBe(1)
    expect(interpreter.call('fib', [3])).toBe(2)
    expect(interpreter.call('fib', [4])).toBe(3)
    expect(interpreter.call('fib', [5])).toBe(5)
    expect(interpreter.call('fib', [10])).toBe(55)
  })

  it('should calculate factorial', () => {
    const interpreter = run(`.f fact n -> n
0\t1
n\tn * fact(n-1)
.
`)
    expect(interpreter.call('fact', [0])).toBe(1)
    expect(interpreter.call('fact', [1])).toBe(1)
    expect(interpreter.call('fact', [5])).toBe(120)
    expect(interpreter.call('fact', [10])).toBe(3628800)
  })

  it('should use constants in expressions', () => {
    const interpreter = run(`TAX\t1.1

.f withTax n -> n
x\tx * TAX
.
`)
    expect(interpreter.call('withTax', [100])).toBeCloseTo(110)
    expect(interpreter.call('withTax', [200])).toBeCloseTo(220)
  })

  it('should handle multiple functions', () => {
    const interpreter = run(`.f double n -> n
x\tx * 2
.

.f quadruple n -> n
x\tdouble(double(x))
.
`)
    expect(interpreter.call('double', [5])).toBe(10)
    expect(interpreter.call('quadruple', [5])).toBe(20)
  })

  it('should handle a complete program', () => {
    const interpreter = run(`# constants
PI\t3.14

# type
.t Circle
radius\tn
.

# object
.o myCircle
radius\t5
.

# function
.f area n -> n
r\tPI * r * r
.
`)
    expect(interpreter.hasFunction('area')).toBe(true)
    expect(interpreter.getConstant('PI')).toBe(3.14)
    expect(interpreter.getObject('myCircle')).toEqual({ radius: 5 })
    expect(interpreter.call('area', [5])).toBeCloseTo(78.5)
  })
})
