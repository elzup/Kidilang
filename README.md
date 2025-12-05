# Kidilang

A 2-column table-based programming language focused on readability.

## Features

- **2-Column Format**: Left column (max 16 chars) | TAB | Right column (max 48 chars)
- **Pattern Matching**: Function definitions with pattern-based dispatch
- **No Nesting**: Flat structure for maximum readability
- **Dual Implementation**: TypeScript and Rust (WASM)

## Syntax

```
# Constants
PI	3.14
TAX	1.1

# Type definition
.t User
name	s
age	n
active	b
.

# Function definition
.f fib n -> n
0	0
1	1
n	fib(n-1) + fib(n-2)
.

# Object
.o User
name	"hiro"
age	22
active	true
.
```

## Primitive Types

| Symbol | Type |
|--------|------|
| `n` | number |
| `s` | string |
| `b` | bool |

## Block Types

| Keyword | Short | Description |
|---------|-------|-------------|
| `.fn` | `.f` | Function definition |
| `.type` | `.t` | Type definition |
| `.obj` | `.o` | Object creation |
| `.alias` | `.a` | Name alias |

## Installation

### TypeScript

```bash
npm install
npm test
```

### Rust (WASM)

```bash
cd kidilang-rs
cargo test
cargo build --target wasm32-unknown-unknown --release
```

## Usage

### TypeScript

```typescript
import { Lexer, Parser, Interpreter } from 'kidilang'

const source = `
.f fib n -> n
0	0
1	1
n	fib(n-1) + fib(n-2)
.
`

const lexer = new Lexer(source)
const parser = new Parser(lexer.tokenize())
const ast = parser.parse()

const interpreter = new Interpreter()
interpreter.interpret(ast)

console.log(interpreter.call('fib', [10])) // 55
```

### Formatter

```typescript
import { Formatter } from 'kidilang'

const fmt = new Formatter()

// Format code (2+ spaces → TAB)
const formatted = fmt.format('name  "hiro"')
// => 'name\t"hiro"\n'

// Validate code
const result = fmt.validate(source)
if (!result.valid) {
  console.log(result.errors)
}
```

## Project Structure

```
.
├── src/                    # TypeScript implementation
│   ├── token.ts
│   ├── lexer.ts
│   ├── ast.ts
│   ├── parser.ts
│   ├── interpreter.ts
│   └── formatter.ts
├── kidilang-rs/            # Rust implementation
│   ├── src/
│   │   ├── lib.rs
│   │   ├── token.rs
│   │   ├── lexer.rs
│   │   ├── ast.rs
│   │   ├── parser.rs
│   │   └── interpreter.rs
│   └── pkg/
│       └── kidilang.wasm   # 21KB WASM binary
├── examples/
│   └── fib.kd
└── docs/
    └── language_spec_v_0_1.md
```

## Tests

| Implementation | Tests |
|----------------|-------|
| TypeScript | 42 |
| Rust | 12 |
| **Total** | **54** |

```bash
# Run all tests
npm test
cd kidilang-rs && cargo test
```

## License

ISC
