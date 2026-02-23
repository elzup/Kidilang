export type TokenType =
  | 'TAB'
  | 'NEWLINE'
  | 'DOT'
  | 'DOT_FN'
  | 'DOT_TYPE'
  | 'DOT_OBJ'
  | 'DOT_ALIAS'
  | 'ARROW'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACKET'
  | 'RBRACKET'
  | 'COMMA'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'SLASH'
  | 'EQ'
  | 'NEQ'
  | 'LT'
  | 'GT'
  | 'LTE'
  | 'GTE'
  | 'AND'
  | 'OR'
  | 'NOT'
  | 'PIPE'
  | 'SPREAD'
  | 'NUMBER'
  | 'STRING'
  | 'BOOL'
  | 'IDENTIFIER'
  | 'COMMENT'
  | 'EOF'

export interface Token {
  type: TokenType
  value: string
  line: number
  column: number
}

export function createToken(
  type: TokenType,
  value: string,
  line: number,
  column: number
): Token {
  return { type, value, line, column }
}
