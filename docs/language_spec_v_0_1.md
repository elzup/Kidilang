# Language Specification v0.1

名前: Kidilang

## 1. Overview
本言語は **2列表形式・タブ区切り・水平幅制限・宣言ベース・ネスト禁止** を特徴とする、新しい可読性特化型の言語である。すべてのコードは **左列（最大16文字）・右列（最大48文字）** の2列で構成され、列区切りには **TAB（タブ）** を使用する。

fmt（フォーマッタ）は、入力中の **スペース2つ → TAB** への変換、および **TAB後のスペース除去** を行い、最終コードの整合性を保証する。また、開発者はエディタ側のタブ幅（tabspace）を **16文字固定** に設定することが推奨される。

---

## 2. Core Rules
### 2.1 行構造
```
<LeftColumn> <TAB> <RightColumn>
```
- 左列は最大16文字。
- 右列は最大48文字。
- TAB は唯一の列区切りとして扱われる。
- ネスト（{} / () / [] の多段階構造）は禁止。ただし値表現として [] や () を 1階層のみ許可可能。

### 2.2 規格外文字列
- TAB の後にスペースを置いてはならない（fmtが削除する）。
- TAB が存在しない行は無効。

---

## 3. Blocks
ブロックは次の形式で開始し、単一行の `.` で終了する。

### 3.1 許可されるブロック記号
| 種類             | 正式形   | 省略形       |
| ---------------- | -------- | ------------ |
| 関数定義         | `.fn`    | `.f`         |
| 型定義           | `.type`  | `.t`         |
| オブジェクト生成 | `.obj`   | `.o`         |
| 別名(alias)      | `.alias` | `.a` / `.as` |

### 3.2 ブロック構文：2形式
#### A. 2行形式（完全形式）
```
.fn
fib
0<TAB>0
1<TAB>1
n<TAB>fib(n-1) + fib(n-2)
.
```

#### B. 省略形式（推奨）
```
.f fib n -> n
0<TAB>0
1<TAB>1
n<TAB>fib(n-1) + fib(n-2)
.
```

---

## 4. Primitive Types (1-letter types)
| 記号 | 意味   |
| ---- | ------ |
| `n`  | number |
| `s`  | string |
| `b`  | bool   |

関数型の表記：
```
n -> n
n n -> b
```

リスト型候補（どれか選択可能）：
- `n*`  (list of numbers)
- `list n`

タプルは 1階層まで許可：
```
(n,s)
```

---

## 5. Alias Block (.a / .as)
長い名前を短く置き換えるための仕組み。

```
.a
ga<TAB>getArea
pd<TAB>processData
fs<TAB>fetchServer
.
```

以後、`ga` を書けば `getArea` に展開される。

---

## 6. Functions
関数は 2列形式の表で記述する。各行は **パターン → 式** となり、上から順にパターンが評価される（または順序非依存の宣言モデル）。

### 6.1 例：fib
```
.f fib n -> n
0<TAB>0
1<TAB>1
n<TAB>fib(n-1) + fib(n-2)
.
```

### 6.2 例：sum
```
.f sum n n -> n
a b<TAB>a + b
.
```

---

## 7. Types (.t)
レコード型は field → type を縦に並べる。
```
.t User
name<TAB>s
age<TAB>n
active<TAB>b
.
```

---

## 8. Objects (.o) — JSON-Friendly
JSON に近い構造を保持し、XML とも近しいツリー形状を持つ。
```
.o User
name<TAB>"hiro"
age<TAB>22
active<TAB>true
.
```

- この形式は JSON の key-value に直接対応。
- 配列は 1階層のみ許可（例：`[1,2,3]`）。
- ネストしたオブジェクトは `.o` ブロックを分割して階層を表現可能。

---

## 9. Formatting Rules (fmt)
fmt は以下を**強制**する：

1. スペース2つ以上 → TAB に変換
2. TAB の後のスペースは削除
3. 左列の最大幅は 16 に揃える（必要ならスペースで自動調整）
4. TAB の表示幅は **16文字** で固定（editor 設定）
5. 右列も最大48文字までに整形
6. 行末の余計な空白も削除

結果としてコードは常に：
```
<16 chars><TAB><48 chars>
```
のテーブル形状になる。

---

## 10. Nesting
- 制御構文のネストは禁止。
- パターンや値としての `[]` `()` の利用は 1階層まで許容。
- 複雑な式はサブ式に分解する：
```
x1<TAB>a + 1
x2<TAB>x1 * c
x3<TAB>x2 - 10
res<TAB>x3 / 2
```

---

## 11. Scope
- 各ブロックは独立したスコープを持つ。
- `.f` `.t` `.o` `.a` の各ブロック単位でスコープが閉じる。
- ブロック外での宣言はグローバルスコープへ入る。

---

## 12. Examples
### 12.1 Complete Program
```
# constants
PI<TAB>3.14
TAX<TAB>1.1

# type
.t User
name<TAB>s
age<TAB>n
active<TAB>b
.

# alias
.a
ga<TAB>getArea
pd<TAB>processData
.

# function
.f fib n -> n
0<TAB>0
1<TAB>1
n<TAB>fib(n-1) + fib(n-2)
.

# object
.o User
name<TAB>"hiro"
age<TAB>22
active<TAB>true
.
```

---

## 13. Future Work
- EBNF 仕様の作成
- 型推論（Hindley–Milner系）
- list / tuple の完全仕様
- JSON / XML への自動エクスポート
- AST設計
- 実装言語の選択（TS / Rust / Go）


---

```mermaid
flowchart TD

A[Source Code<br/>.kd ファイル] --> B[Lexer<br/>字句解析<br/>TAB で2列を抽出]
B --> C[Parser<br/>構文解析<br/>Block 単位の AST 生成]
C --> D[Resolver<br/>Alias 展開<br/>参照チェック]
D --> E[Type Checker<br/>n/s/b の型検査<br/>関数型の整合性]
E --> F[Evaluator / Runtime<br/>関数実行・パターン評価]
F --> G[Output / Result]
```
