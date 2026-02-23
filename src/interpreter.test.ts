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

  it('should evaluate numeric comparisons', () => {
    const interpreter = run(`.f gt n n -> b
a b\ta > b
.

.f gte n n -> b
a b\ta >= b
.

.f lt n n -> b
a b\ta < b
.

.f lte n n -> b
a b\ta <= b
.

.f eq n n -> b
a b\ta == b
.

.f neq n n -> b
a b\ta != b
.
`)
    expect(interpreter.call('gt', [3, 2])).toBe(true)
    expect(interpreter.call('gt', [2, 3])).toBe(false)
    expect(interpreter.call('gt', [2, 2])).toBe(false)

    expect(interpreter.call('gte', [3, 2])).toBe(true)
    expect(interpreter.call('gte', [2, 2])).toBe(true)
    expect(interpreter.call('gte', [1, 2])).toBe(false)

    expect(interpreter.call('lt', [1, 2])).toBe(true)
    expect(interpreter.call('lt', [2, 1])).toBe(false)

    expect(interpreter.call('lte', [1, 2])).toBe(true)
    expect(interpreter.call('lte', [2, 2])).toBe(true)

    expect(interpreter.call('eq', [5, 5])).toBe(true)
    expect(interpreter.call('eq', [5, 6])).toBe(false)

    expect(interpreter.call('neq', [5, 6])).toBe(true)
    expect(interpreter.call('neq', [5, 5])).toBe(false)
  })

  it('should evaluate string equality', () => {
    const interpreter = run(`.f streq s s -> b
a b\ta == b
.
`)
    expect(interpreter.call('streq', ['hello', 'hello'])).toBe(true)
    expect(interpreter.call('streq', ['hello', 'world'])).toBe(false)
  })

  it('should evaluate comparison with arithmetic', () => {
    const interpreter = run(`.f check n -> b
n\tn * 2 > 10
.
`)
    expect(interpreter.call('check', [6])).toBe(true)
    expect(interpreter.call('check', [5])).toBe(false)
    expect(interpreter.call('check', [4])).toBe(false)
  })

  it('should evaluate logical and', () => {
    const interpreter = run(`.f both b b -> b
a b\ta && b
.
`)
    expect(interpreter.call('both', [true, true])).toBe(true)
    expect(interpreter.call('both', [true, false])).toBe(false)
    expect(interpreter.call('both', [false, true])).toBe(false)
    expect(interpreter.call('both', [false, false])).toBe(false)
  })

  it('should evaluate logical or', () => {
    const interpreter = run(`.f either b b -> b
a b\ta || b
.
`)
    expect(interpreter.call('either', [true, true])).toBe(true)
    expect(interpreter.call('either', [true, false])).toBe(true)
    expect(interpreter.call('either', [false, true])).toBe(true)
    expect(interpreter.call('either', [false, false])).toBe(false)
  })

  it('should evaluate logical not', () => {
    const interpreter = run(`.f negate b -> b
x\t!x
.
`)
    expect(interpreter.call('negate', [true])).toBe(false)
    expect(interpreter.call('negate', [false])).toBe(true)
  })

  it('should evaluate combined logical and comparison', () => {
    const interpreter = run(`.f inRange n -> b
n\tn >= 1 && n <= 10
.
`)
    expect(interpreter.call('inRange', [5])).toBe(true)
    expect(interpreter.call('inRange', [1])).toBe(true)
    expect(interpreter.call('inRange', [10])).toBe(true)
    expect(interpreter.call('inRange', [0])).toBe(false)
    expect(interpreter.call('inRange', [11])).toBe(false)
  })

  it('should evaluate guard conditions', () => {
    const interpreter = run(`.f abs n -> n
n | n >= 0\tn
n\t0 - n
.
`)
    expect(interpreter.call('abs', [5])).toBe(5)
    expect(interpreter.call('abs', [0])).toBe(0)
    expect(interpreter.call('abs', [-3])).toBe(3)
  })

  it('should evaluate multiple guards', () => {
    const interpreter = run(`.f classify n -> s
n | n > 0\t"positive"
n | n == 0\t"zero"
n\t"negative"
.
`)
    expect(interpreter.call('classify', [5])).toBe('positive')
    expect(interpreter.call('classify', [0])).toBe('zero')
    expect(interpreter.call('classify', [-1])).toBe('negative')
  })

  it('should concatenate strings with +', () => {
    const interpreter = run(`.f greet s s -> s
a b\ta + b
.
`)
    expect(interpreter.call('greet', ['hello', ' world'])).toBe('hello world')
  })

  it('should use strlen built-in', () => {
    const interpreter = run(`.f len s -> n
s\tstrlen(s)
.
`)
    expect(interpreter.call('len', ['hello'])).toBe(5)
    expect(interpreter.call('len', [''])).toBe(0)
  })

  it('should use charAt built-in', () => {
    const interpreter = run(`.f at s n -> s
s i\tcharAt(s, i)
.
`)
    expect(interpreter.call('at', ['hello', 0])).toBe('h')
    expect(interpreter.call('at', ['hello', 4])).toBe('o')
  })

  it('should use substr built-in', () => {
    const interpreter = run(`.f mid s n n -> s
s a b\tsubstr(s, a, b)
.
`)
    expect(interpreter.call('mid', ['hello', 1, 3])).toBe('ell')
  })

  it('should use charCode and fromCharCode built-ins', () => {
    const interpreter = run(`.f code s -> n
s\tcharCode(s)
.

.f chr n -> s
n\tfromCharCode(n)
.
`)
    expect(interpreter.call('code', ['A'])).toBe(65)
    expect(interpreter.call('chr', [65])).toBe('A')
  })

  it('should use toString built-in', () => {
    const interpreter = run(`.f numToStr n -> s
n\ttoString(n)
.
`)
    expect(interpreter.call('numToStr', [42])).toBe('42')
  })

  it('should use list built-ins', () => {
    const interpreter = run(`.f hd n -> n
xs\thead(xs)
.

.f tl n -> n
xs\ttail(xs)
.

.f prepend n n -> n
x xs\tcons(x, xs)
.

.f len n -> n
xs\tlength(xs)
.
`)
    expect(interpreter.call('hd', [[1, 2, 3]])).toBe(1)
    expect(interpreter.call('tl', [[1, 2, 3]])).toEqual([2, 3])
    expect(interpreter.call('prepend', [0, [1, 2]])).toEqual([0, 1, 2])
    expect(interpreter.call('len', [[1, 2, 3]])).toBe(3)
  })

  it('should pattern match with spread in arrays', () => {
    const interpreter = run(`.f sum n -> n
[]\t0
[x, ...xs]\tx + sum(xs)
.
`)
    expect(interpreter.call('sum', [[1, 2, 3]])).toBe(6)
    expect(interpreter.call('sum', [[]])).toBe(0)
    expect(interpreter.call('sum', [[10]])).toBe(10)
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
