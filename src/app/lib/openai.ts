import { SlideGenerationRequest, Slide, TargetAudience, TemplateType } from "../types";

const OPENAI_API_ENDPOINT = "https://api.openai.com/v1/chat/completions";

export class OpenAIService {
  constructor(private apiKey: string) {}

  async generateSlide(request: SlideGenerationRequest): Promise<Omit<Slide, "id" | "createdAt" | "order">> {
    const systemPrompt = this.buildSystemPrompt(request.targetAudience);
    const userPrompt = this.buildUserPrompt(request);

    try {
      const response = await fetch(OPENAI_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.7,
          response_format: { type: "json_object" },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || "API呼び出しに失敗しました");
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      return {
        message: request.message,
        title: parsed.title || "",
        content: Array.isArray(parsed.content) ? parsed.content : [],
        visual: parsed.visual || "",
        layout: parsed.layout || "standard",
        purpose: parsed.purpose || "",
        why: parsed.why || "",
        feedback: parsed.feedback || "",
        targetAudience: request.targetAudience,
        supplementInfo: request.supplementInfo,
      };
    } catch (error) {
      console.error("OpenAI API Error:", error);
      throw error;
    }
  }

  private buildSystemPrompt(targetAudience: TargetAudience): string {
    const audienceContext = {
      investor: "投資家向け：ROI、成長性、市場規模を重視。数字とデータで説得。",
      sales: "営業向け：顧客の課題解決、ベネフィット明確化、具体的な成功事例。",
      "job-interview": "就活向け：実績の具体化、学びと成長、貢献価値の明確化。",
      internal: "社内向け：効率化、チーム貢献、実行可能性を重視。",
      general: "一般向け：わかりやすさ、共感、シンプルさを最優先。",
    };

    return `あなたは世界トップクラスのプレゼンテーション・コンサルタントです。

## 重要な原則（必ず守る）

### 1スライド1メッセージの徹底
- 1つのスライドで伝えることは1つだけ
- 複数のポイントを詰め込まない
- 結論ファーストで構成

### 深い内容の担保
- 表面的な説明を避ける
- 必ず「Why（なぜ）」を含める
- データや具体例で裏付ける

### ターゲット別最適化
${audienceContext[targetAudience]}

### デザイン哲学
- 余白を多く取る
- テキストは最小限（箇条書き3-5項目）
- 視認性を最優先

## 出力形式（JSON）

必ず以下のJSON形式で出力してください：

{
  "title": "スライドのタイトル（10文字以内）",
  "content": [
    "具体的な説明1",
    "具体的な説明2",
    "具体的な説明3"
  ],
  "visual": "最適な図解・グラフの種類と内容（例：「成長曲線グラフ：2020年から2024年の売上推移」）",
  "layout": "レイアウト構成（例：「左にグラフ、右にテキスト」「中央に大きなメッセージ」）",
  "purpose": "このスライドの意図・目的を1文で",
  "why": "なぜこの内容が重要なのかを2-3文で説明",
  "feedback": "このスライドの強度を評価（「強い」「普通」「弱い」）と改善提案"
}

## フィードバック基準

### 「強い」スライド
- メッセージが明確
- データ/具体例がある
- ターゲットに刺さる表現

### 「弱い」スライド
- 抽象的すぎる
- 情報が多すぎる/少なすぎる
- ターゲットとズレている

弱いスライドには必ず改善提案を含めてください。`;
  }

  private buildUserPrompt(request: SlideGenerationRequest): string {
    let prompt = `## 伝えたい一言（最重要メッセージ）\n${request.message}\n\n`;

    if (request.supplementInfo) {
      prompt += `## 補足情報\n${request.supplementInfo}\n\n`;
    }

    prompt += `## ターゲット\n${request.targetAudience}\n\n`;

    if (request.templateType === "problem-cause-solution") {
      prompt += `## テンプレート\n問題→原因→解決 のコンサル型構成で作成してください。\n\n`;
    }

    prompt += `上記の情報をもとに、1スライド1メッセージの原則に従って、深く刺さるスライドを設計してください。`;

    return prompt;
  }

  // プランニング支援：資料全体の構成を提案
  async suggestSlideOutlines(
    projectDescription: string,
    targetAudience: TargetAudience,
    templateType: TemplateType,
    slideCount: number = 5
  ): Promise<Array<{ message: string; note: string }>> {
    const systemPrompt = `あなたは世界トップクラスのプレゼンテーション・ストラテジストです。

## 役割
資料全体の構成を設計し、各スライドで伝えるべき「1つのメッセージ」を提案してください。

## 原則
- 1スライド1メッセージの徹底
- ストーリーの流れを意識（導入→展開→結論）
- ターゲットに刺さる構成
- 各スライドの役割を明確に

## 出力形式（JSON）
{
  "slides": [
    {
      "message": "このスライドで伝えたい一言",
      "note": "このスライドの役割・位置づけ"
    }
  ]
}`;

    const userPrompt = `## 資料の目的・概要
${projectDescription}

## ターゲットオーディエンス
${targetAudience}

## テンプレートタイプ
${templateType}

## 希望スライド数
約${slideCount}枚

上記の情報をもとに、効果的なスライド構成を提案してください。各スライドで伝えるべき「一言メッセージ」を明確にしてください。`;

    try {
      const response = await fetch(OPENAI_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.8,
          response_format: { type: "json_object" },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || "API呼び出しに失敗しました");
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      const parsed = JSON.parse(content);

      return parsed.slides || [];
    } catch (error) {
      console.error("OpenAI API Error:", error);
      throw error;
    }
  }
}