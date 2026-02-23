# Kidilang 開発タスク

## 1. 自己ホスト化（Self-Hosting）

Kidilang 自身で Kidilang のインタープリタ/コンパイラを記述できるようにするためのステップ。

### Phase 1: 言語機能の拡充

- [x] **文字列操作の追加**
  - 文字列連結 (`+`)
  - 部分文字列取得 (`substr`)
  - 文字列長取得 (`strlen`)
  - 文字取得 (`charAt`, `charCode`, `fromCharCode`)
  - 文字列変換 (`toString`)

- [x] **比較演算子の追加**
  - `==`, `!=`, `<`, `>`, `<=`, `>=`
  - BinaryExpr に追加

- [x] **論理演算子の追加**
  - `&&`, `||`, `!`

- [x] **ガード条件の追加**
  - パターンマッチの拡張（`パターン | 条件 → 式`）

- [x] **リスト操作の実装**
  - `head`, `tail`, `cons`, `length`, `concat`, `isEmpty`
  - リストのパターンマッチ `[x, ...xs]`

### Phase 2: 標準ライブラリ

- [ ] **IO 操作**
  - `print` / `println`
  - `readFile` / `writeFile`

- [ ] **文字列処理**
  - `split`, `join`, `trim`
  - `charAt`, `charCode`

- [ ] **リスト処理**
  - `map`, `filter`, `fold`
  - `length`, `concat`

### Phase 3: Lexer の Kidilang 実装

- [ ] Token 型を Kidilang の `.t` で定義
- [ ] 字句解析ロジックを `.f` で実装
- [ ] TAB 分割処理の実装

### Phase 4: Parser の Kidilang 実装

- [ ] AST 型を Kidilang の `.t` で定義
- [ ] ブロック解析（`.f`, `.t`, `.o`, `.a`）
- [ ] 式パーサーの実装

### Phase 5: Interpreter の Kidilang 実装

- [ ] 環境（スコープ）の実装
- [ ] パターンマッチ評価
- [ ] 式評価器

### Phase 6: 統合とテスト

- [ ] 自己ホスト版でテストケースを実行
- [ ] TypeScript 版との出力比較
- [ ] パフォーマンス計測

---

## 2. VSCode 開発環境の整備

快適に Kidilang を開発・利用するためのツール群。

### 2.1 VSCode 拡張機能の開発

#### シンタックスハイライト

- [ ] TextMate grammar (`.tmLanguage.json`) の作成
  - ブロックキーワード: `.fn`, `.f`, `.type`, `.t`, `.obj`, `.o`, `.alias`, `.a`
  - プリミティブ型: `n`, `s`, `b`
  - コメント: `#`
  - リテラル: 数値、文字列、真偽値

- [ ] Language Configuration の設定
  - コメントトグル
  - ブラケットペア
  - 自動インデント

#### 言語サーバー（LSP）

- [ ] Language Server Protocol 実装
  - ホバー情報（型情報表示）
  - 定義へジャンプ
  - 参照検索
  - シンボル一覧
  - 診断（エラー/警告表示）

- [ ] 自動補完
  - キーワード補完
  - 関数名補完
  - 型名補完

#### フォーマッタ連携

- [ ] `formatter.ts` を VSCode フォーマッタとして統合
- [ ] Format on Save 対応
- [ ] Range フォーマット対応

#### その他の機能

- [ ] スニペット定義
  - `.f` ブロックテンプレート
  - `.t` ブロックテンプレート
  - `.o` ブロックテンプレート

- [ ] アウトライン表示
  - 関数一覧
  - 型一覧
  - オブジェクト一覧

### 2.2 エディタ設定

- [ ] `.vscode/settings.json` の推奨設定

  ```json
  {
    "editor.tabSize": 16,
    "editor.insertSpaces": false,
    "editor.detectIndentation": false,
    "[kidilang]": {
      "editor.formatOnSave": true
    }
  }
  ```

- [ ] `.editorconfig` の作成
  ```ini
  [*.kd]
  indent_style = tab
  tab_width = 16
  ```

### 2.3 サードパーティツール連携

#### Tree-sitter

- [ ] tree-sitter-kidilang grammar の作成
  - 高速なパース
  - インクリメンタルパース対応
  - 他エディタ（Neovim, Helix 等）での利用

#### WASM ビルド

- [ ] Interpreter の WASM 化
  - ブラウザ上での実行
  - VSCode Web 対応
  - Playground サイト構築

#### CLI ツール

- [ ] `kidilang` CLI の整備
  - `kidilang run <file.kd>` - 実行
  - `kidilang fmt <file.kd>` - フォーマット
  - `kidilang check <file.kd>` - 型チェック
  - `kidilang repl` - REPL モード

- [ ] npm パッケージとして公開
  - `npx kidilang` で実行可能に

### 2.4 デバッグ対応

- [ ] Debug Adapter Protocol (DAP) 実装
  - ブレークポイント
  - ステップ実行
  - 変数インスペクタ
  - コールスタック表示

### 2.5 テスト・CI

- [ ] VSCode Extension のテスト
  - E2E テスト（vscode-test）
  - ユニットテスト

- [ ] GitHub Actions での CI
  - 拡張機能のビルド
  - テスト実行
  - マーケットプレイス公開

---

## 3. 優先度・ロードマップ案

### 短期（MVP）

1. シンタックスハイライト（TextMate grammar）
2. 基本的なエディタ設定（tabSize: 16）
3. CLI ツール整備

### 中期

1. Language Server（基本機能）
2. フォーマッタ連携
3. 言語機能の拡充（比較・論理演算子）

### 長期

1. 自己ホスト化
2. Debug Adapter
3. tree-sitter grammar
4. WASM 対応

---

## 参考リソース

- [VSCode Language Extensions](https://code.visualstudio.com/api/language-extensions/overview)
- [Language Server Protocol](https://microsoft.github.io/language-server-protocol/)
- [TextMate Grammars](https://macromates.com/manual/en/language_grammars)
- [tree-sitter](https://tree-sitter.github.io/tree-sitter/)
- [Debug Adapter Protocol](https://microsoft.github.io/debug-adapter-protocol/)
