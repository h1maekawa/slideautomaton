# SlideForge - 次世代スライド作成Webアプリ

**伝わる資料を作る思考ツール**

## 🎯 プロダクトコンセプト

従来のAIスライド生成ツールの課題を解決：
- ❌ 内容が浅い → ✅ 「Why」を必ず含める深い内容
- ❌ スライドの意図が不明確 → ✅ 各スライドに「目的」を明示
- ❌ 量産型デザイン → ✅ ブランドカラー・ロゴ対応
- ❌ 編集がしづらい → ✅ Notion風の直感的な編集UI

## 🚀 コア機能

### 1. ワンスライド生成機能
**1スライド1メッセージ**の原則に基づいた生成：

```typescript
入力:
- このスライドで伝えたい一言（最重要）
- 補足情報（任意）
- ターゲット（投資家/営業/就活/社内/一般）

出力:
{
  message: "結論",
  title: "スライドタイトル",
  content: ["具体的な説明"],
  visual: "最適な図解・グラフ",
  layout: "レイアウト構成",
  purpose: "スライドの意図",
  why: "なぜこの内容なのか",
  feedback: "AIからのフィードバック"
}
```

### 2. ロゴ・ブランド対応
- 会社ロゴのアップロード
- プライマリ・セカンダリカラーの設定
- スライドへの自動適用

### 3. AIフィードバック機能
生成されたスライドを評価：
- **「強い」**: メッセージが明確、データあり、ターゲットに刺さる
- **「普通」**: 改善の余地あり
- **「弱い」**: 抽象的すぎる、情報過多/不足

### 4. ドラッグ&ドロップで並び替え
- React DnDによる直感的な順序変更
- カード形式のUI

### 5. プレゼンモード
- フルスクリーンプレビュー
- キーボードナビゲーション（← →）
- ブランドカラー・ロゴの反映

## 📁 ディレクトリ構成

```
/src/app/
├── App.tsx                 # エントリーポイント
├── routes.tsx              # React Router設定
├── types/
│   └── index.ts           # 型定義
├── lib/
│   ├── storage.ts         # localStorage管理
│   └── openai.ts          # OpenAI API統合
├── components/
│   ├── RootLayout.tsx     # 共通レイアウト
│   └── ui/                # shadcn/uiコンポーネント
└── pages/
    ├── Dashboard.tsx      # スライド一覧（ドラッグ&ドロップ対応）
    ├── CreateSlide.tsx    # 新規作成
    ├── EditSlide.tsx      # 編集
    ├── Settings.tsx       # 設定（API/ブランド）
    ├── Preview.tsx        # プレビュー/プレゼンモード
    └── NotFound.tsx       # 404
```

## 🛠 技術スタック

- **React 18** + **TypeScript**
- **React Router v7** (Data Mode)
- **Tailwind CSS v4**
- **shadcn/ui** (UIコンポーネント)
- **React DnD** (ドラッグ&ドロップ)
- **Lucide React** (アイコン)
- **OpenAI API** (gpt-4o-mini)

## 🔐 データ永続化

- **localStorage**を使用
- `slides`: スライドデータ
- `app_settings`: APIキー、ブランド設定

## 📊 状態管理設計

```typescript
// Slide
interface Slide {
  id: string;
  message: string;        // 伝えたい一言
  title: string;
  content: string[];
  visual: string;
  layout: string;
  purpose: string;        // スライドの意図
  why: string;            // なぜ重要か
  feedback: string;       // AIフィードバック
  targetAudience: TargetAudience;
  supplementInfo?: string;
  createdAt: number;
  order: number;
}

// Settings
interface AppSettings {
  openaiApiKey?: string;
  brandSettings: {
    logo?: string;         // Base64
    primaryColor: string;
    secondaryColor: string;
  };
}
```

## 🎨 AIプロンプト設計

### システムプロンプトの原則

1. **1スライド1メッセージの徹底**
2. **深い内容の担保**（Whyを含める）
3. **ターゲット別最適化**
4. **デザイン哲学**（余白多め、テキスト最小限）

### ターゲット別コンテキスト

- **投資家**: ROI、成長性、市場規模
- **営業**: 顧客の課題解決、ベネフィット
- **就活**: 実績の具体化、学びと成長
- **社内**: 効率化、チーム貢献
- **一般**: わかりやすさ、共感

## 🚀 セットアップ

### 1. OpenAI APIキーの取得

https://platform.openai.com/api-keys

### 2. APIキーの設定

アプリ内「設定」ページでAPIキーを入力

### 3. スライド作成の流れ

1. 「新規作成」をクリック
2. 伝えたい一言を入力
3. ターゲットを選択
4. 「スライドを生成」をクリック
5. 生成されたスライドを確認
6. 必要に応じて編集
7. プレビューで確認

## 🎯 使い方のコツ

### 効果的な「伝えたい一言」の例

❌ **悪い例**: 「新製品について」
✅ **良い例**: 「新製品は市場を3倍に拡大できる」

❌ **悪い例**: 「課題がある」
✅ **良い例**: 「現状のコストは年間5000万円の無駄」

### 補足情報の活用

具体的なデータ、背景、事例を含めることで、AIがより深い内容を生成します。

例:
```
現在の市場規模は100億円。競合は3社。
当社の技術は特許取得済みで、コストを50%削減可能。
2024年のテスト導入では顧客満足度95%を達成。
```

## 🔄 今後の拡張機能案

- [ ] PDFエクスポート機能
- [ ] PowerPoint/Google Slides連携
- [ ] チームコラボレーション機能
- [ ] テンプレートライブラリ
- [ ] 画像生成AI統合
- [ ] プレゼンテーション練習モード
- [ ] スライドの分析・改善提案

## 📝 ライセンス

MIT

## 🙏 クレジット

- UI Components: [shadcn/ui](https://ui.shadcn.com/)
- Icons: [Lucide](https://lucide.dev/)
- AI: [OpenAI GPT-4o-mini](https://openai.com/)

---

**Made with ❤️ for better presentations**
