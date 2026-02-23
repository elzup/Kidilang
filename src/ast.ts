export type ASTNode =
  | Program
  | FunctionDef
  | TypeDef
  | ObjectDef
  | AliasDef
  | Constant
  | PatternCase
  | Expression

export interface Program {
  type: 'Program'
  body: (FunctionDef | TypeDef | ObjectDef | AliasDef | Constant)[]
}

export interface FunctionDef {
  type: 'FunctionDef'
  name: string
  params: string[] // parameter type signatures like ['n', 'n']
  returnType: string // return type like 'n'
  cases: PatternCase[]
}

export interface PatternCase {
  type: 'PatternCase'
  pattern: Expression[] // left column (patterns)
  guard?: Expression // optional guard condition (after |)
  body: Expression // right column (expression)
}

export interface TypeDef {
  type: 'TypeDef'
  name: string
  fields: { name: string; fieldType: string }[]
}

export interface ObjectDef {
  type: 'ObjectDef'
  name: string
  fields: { name: string; value: Expression }[]
}

export interface AliasDef {
  type: 'AliasDef'
  aliases: { short: string; long: string }[]
}

export interface Constant {
  type: 'Constant'
  name: string
  value: Expression
}

// Expressions
export type Expression =
  | NumberLiteral
  | StringLiteral
  | BoolLiteral
  | Identifier
  | BinaryExpr
  | UnaryExpr
  | CallExpr
  | ArrayExpr
  | TupleExpr
  | SpreadElement

export interface NumberLiteral {
  type: 'NumberLiteral'
  value: number
}

export interface StringLiteral {
  type: 'StringLiteral'
  value: string
}

export interface BoolLiteral {
  type: 'BoolLiteral'
  value: boolean
}

export interface Identifier {
  type: 'Identifier'
  name: string
}

export interface BinaryExpr {
  type: 'BinaryExpr'
  operator: '+' | '-' | '*' | '/' | '==' | '!=' | '<' | '>' | '<=' | '>=' | '&&' | '||'
  left: Expression
  right: Expression
}

export interface UnaryExpr {
  type: 'UnaryExpr'
  operator: '!'
  operand: Expression
}

export interface CallExpr {
  type: 'CallExpr'
  callee: string
  args: Expression[]
}

export interface ArrayExpr {
  type: 'ArrayExpr'
  elements: Expression[]
}

export interface TupleExpr {
  type: 'TupleExpr'
  elements: Expression[]
}

export interface SpreadElement {
  type: 'SpreadElement'
  name: string
}
