import {
  Program,
  FunctionDef,
  TypeDef,
  ObjectDef,
  AliasDef,
  Constant,
  Expression,
  PatternCase,
} from './ast.js'

export type PrimitiveValue = number | string | boolean
export interface ValueArray extends Array<Value> {}
export interface ValueObject extends Record<string, Value> {}
export type Value = PrimitiveValue | ValueArray | ValueObject

export class Interpreter {
  private functions: Map<string, FunctionDef> = new Map()
  private types: Map<string, TypeDef> = new Map()
  private objects: Map<string, Record<string, Value>> = new Map()
  private aliases: Map<string, string> = new Map()
  private constants: Map<string, Value> = new Map()

  interpret(program: Program): void {
    // First pass: collect all definitions
    for (const node of program.body) {
      switch (node.type) {
        case 'FunctionDef':
          this.functions.set(node.name, node)
          break
        case 'TypeDef':
          this.types.set(node.name, node)
          break
        case 'ObjectDef':
          this.registerObject(node)
          break
        case 'AliasDef':
          this.registerAliases(node)
          break
        case 'Constant':
          this.constants.set(node.name, this.evalExpr(node.value, new Map()))
          break
      }
    }
  }

  private registerObject(obj: ObjectDef): void {
    const value: Record<string, Value> = {}
    for (const field of obj.fields) {
      value[field.name] = this.evalExpr(field.value, new Map())
    }
    this.objects.set(obj.name, value)
  }

  private registerAliases(aliasDef: AliasDef): void {
    for (const alias of aliasDef.aliases) {
      this.aliases.set(alias.short, alias.long)
    }
  }

  call(name: string, args: Value[]): Value {
    // Check built-in functions first
    const builtin = this.callBuiltin(name, args)
    if (builtin !== undefined) {
      return builtin
    }

    const fn = this.functions.get(name)
    if (!fn) {
      throw new Error(`Unknown function: ${name}`)
    }

    // Try each pattern case
    for (const patternCase of fn.cases) {
      const bindings = this.matchPattern(patternCase, args)
      if (bindings !== null) {
        // Check guard condition if present
        if (patternCase.guard) {
          const guardResult = this.evalExpr(patternCase.guard, bindings)
          if (!guardResult) continue
        }
        return this.evalExpr(patternCase.body, bindings)
      }
    }

    throw new Error(`No matching pattern for ${name}(${args.join(', ')})`)
  }

  private matchPattern(
    patternCase: PatternCase,
    args: Value[]
  ): Map<string, Value> | null {
    const bindings = new Map<string, Value>()

    if (patternCase.pattern.length !== args.length) {
      return null
    }

    for (let i = 0; i < patternCase.pattern.length; i++) {
      const pattern = patternCase.pattern[i]!
      const arg = args[i]!

      if (!this.matchSinglePattern(pattern, arg, bindings)) {
        return null
      }
    }

    return bindings
  }

  private matchSinglePattern(
    pattern: Expression,
    value: Value,
    bindings: Map<string, Value>
  ): boolean {
    switch (pattern.type) {
      case 'NumberLiteral':
        return pattern.value === value

      case 'StringLiteral':
        return pattern.value === value

      case 'BoolLiteral':
        return pattern.value === value

      case 'Identifier':
        // Variable pattern - always matches and binds
        bindings.set(pattern.name, value)
        return true

      case 'ArrayExpr': {
        if (!Array.isArray(value)) return false
        const hasSpread = pattern.elements.some((e) => e.type === 'SpreadElement')
        if (hasSpread) {
          const spreadIndex = pattern.elements.findIndex((e) => e.type === 'SpreadElement')
          const beforeSpread = pattern.elements.slice(0, spreadIndex)
          const spreadElem = pattern.elements[spreadIndex]!
          if (value.length < beforeSpread.length) return false
          for (let i = 0; i < beforeSpread.length; i++) {
            if (!this.matchSinglePattern(beforeSpread[i]!, value[i]!, bindings)) return false
          }
          if (spreadElem.type === 'SpreadElement') {
            bindings.set(spreadElem.name, value.slice(beforeSpread.length))
          }
          return true
        }
        if (pattern.elements.length !== value.length) return false
        return pattern.elements.every((elem, i) =>
          this.matchSinglePattern(elem, value[i]!, bindings)
        )
      }

      case 'TupleExpr':
        if (!Array.isArray(value)) return false
        if (pattern.elements.length !== value.length) return false
        return pattern.elements.every((elem, i) =>
          this.matchSinglePattern(elem, value[i]!, bindings)
        )

      default:
        return false
    }
  }

  private evalExpr(expr: Expression, env: Map<string, Value>): Value {
    switch (expr.type) {
      case 'NumberLiteral':
        return expr.value

      case 'StringLiteral':
        return expr.value

      case 'BoolLiteral':
        return expr.value

      case 'Identifier': {
        // Check local bindings first
        if (env.has(expr.name)) {
          return env.get(expr.name)!
        }
        // Check constants
        if (this.constants.has(expr.name)) {
          return this.constants.get(expr.name)!
        }
        // Check aliases
        const aliasTarget = this.aliases.get(expr.name)
        if (aliasTarget && this.constants.has(aliasTarget)) {
          return this.constants.get(aliasTarget)!
        }
        throw new Error(`Unknown identifier: ${expr.name}`)
      }

      case 'BinaryExpr': {
        const left = this.evalExpr(expr.left, env)
        const right = this.evalExpr(expr.right, env)

        switch (expr.operator) {
          case '+':
            if (typeof left === 'string' && typeof right === 'string') {
              return left + right
            }
            if (typeof left !== 'number' || typeof right !== 'number') {
              throw new Error('+ requires two numbers or two strings')
            }
            return left + right
          case '-':
          case '*':
          case '/':
            if (typeof left !== 'number' || typeof right !== 'number') {
              throw new Error('Arithmetic operations require numbers')
            }
            switch (expr.operator) {
              case '-':
                return left - right
              case '*':
                return left * right
              case '/':
                return left / right
            }
            break
          case '==':
            return left === right
          case '!=':
            return left !== right
          case '<':
          case '>':
          case '<=':
          case '>=':
            if (typeof left !== 'number' || typeof right !== 'number') {
              throw new Error('Ordering operations require numbers')
            }
            switch (expr.operator) {
              case '<':
                return left < right
              case '>':
                return left > right
              case '<=':
                return left <= right
              case '>=':
                return left >= right
            }
          case '&&':
            return !!left && !!right
          case '||':
            return !!left || !!right
        }
      }

      case 'UnaryExpr': {
        const operand = this.evalExpr(expr.operand, env)
        switch (expr.operator) {
          case '!':
            return !operand
        }
      }

      case 'CallExpr': {
        const args = expr.args.map((arg) => this.evalExpr(arg, env))
        return this.call(expr.callee, args)
      }

      case 'ArrayExpr':
        return expr.elements.map((elem) => this.evalExpr(elem, env))

      case 'TupleExpr':
        return expr.elements.map((elem) => this.evalExpr(elem, env))

      case 'SpreadElement':
        throw new Error('SpreadElement can only be used in patterns')
    }
  }

  private callBuiltin(name: string, args: Value[]): Value | undefined {
    switch (name) {
      case 'strlen': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new Error('strlen requires one string argument')
        }
        return args[0].length
      }
      case 'charAt': {
        if (args.length !== 2 || typeof args[0] !== 'string' || typeof args[1] !== 'number') {
          throw new Error('charAt requires a string and a number')
        }
        return args[0][args[1]] ?? ''
      }
      case 'substr': {
        if (args.length < 2 || typeof args[0] !== 'string' || typeof args[1] !== 'number') {
          throw new Error('substr requires a string, start index, and optional length')
        }
        const str = args[0]
        const start = args[1]
        const len = typeof args[2] === 'number' ? args[2] : undefined
        return len !== undefined ? str.substring(start, start + len) : str.substring(start)
      }
      case 'charCode': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new Error('charCode requires one string argument')
        }
        return args[0].charCodeAt(0)
      }
      case 'fromCharCode': {
        if (args.length !== 1 || typeof args[0] !== 'number') {
          throw new Error('fromCharCode requires one number argument')
        }
        return String.fromCharCode(args[0])
      }
      case 'toString': {
        if (args.length !== 1) {
          throw new Error('toString requires one argument')
        }
        return String(args[0])
      }
      case 'head': {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new Error('head requires one list argument')
        }
        if (args[0].length === 0) {
          throw new Error('head of empty list')
        }
        return args[0][0]!
      }
      case 'tail': {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new Error('tail requires one list argument')
        }
        if (args[0].length === 0) {
          throw new Error('tail of empty list')
        }
        return args[0].slice(1)
      }
      case 'cons': {
        if (args.length !== 2 || !Array.isArray(args[1])) {
          throw new Error('cons requires a value and a list')
        }
        return [args[0]!, ...args[1]]
      }
      case 'length': {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new Error('length requires one list argument')
        }
        return args[0].length
      }
      case 'concat': {
        if (args.length !== 2 || !Array.isArray(args[0]) || !Array.isArray(args[1])) {
          throw new Error('concat requires two list arguments')
        }
        return [...args[0], ...args[1]]
      }
      case 'isEmpty': {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new Error('isEmpty requires one list argument')
        }
        return args[0].length === 0
      }
      default:
        return undefined
    }
  }

  // Utility methods for inspection
  getConstant(name: string): Value | undefined {
    return this.constants.get(name)
  }

  getObject(name: string): Record<string, Value> | undefined {
    return this.objects.get(name)
  }

  hasFunction(name: string): boolean {
    return this.functions.has(name)
  }
}
