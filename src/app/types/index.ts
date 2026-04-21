export type TargetAudience = 
  | "investor" 
  | "sales" 
  | "job-interview" 
  | "internal" 
  | "general";

export type TemplateType = 
  | "problem-cause-solution" 
  | "custom";

export interface SlideOutline {
  id: string;
  message: string; // 伝えたい一言
  note?: string; // メモ
  order: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  targetAudience: TargetAudience;
  templateType: TemplateType;
  createdAt: number;
  updatedAt: number;
  slideOutlines: SlideOutline[]; // プランニング段階のスライド構成
}

export interface Slide {
  id: string;
  projectId: string; // プロジェクトID追加
  message: string; // 伝えたい一言（最重要）
  title: string;
  content: string[];
  visual: string; // 図解・グラフの説明
  layout: string;
  purpose: string; // このスライドの意図
  why: string; // なぜこの内容なのか
  feedback: string; // AIからのフィードバック
  targetAudience: TargetAudience;
  supplementInfo?: string; // 補足情報
  createdAt: number;
  order: number;
}

export interface BrandSettings {
  logo?: string; // Base64
  primaryColor: string;
  secondaryColor: string;
}

export interface AppSettings {
  openaiApiKey?: string;
  brandSettings: BrandSettings;
}

export interface SlideGenerationRequest {
  message: string;
  supplementInfo?: string;
  targetAudience: TargetAudience;
  templateType?: TemplateType;
}