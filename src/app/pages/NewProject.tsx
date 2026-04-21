import { useState } from "react";
import { useNavigate } from "react-router";
import { Lightbulb, Target, Users, FileText, ArrowRight } from "lucide-react";
import { TargetAudience, TemplateType, Project } from "../types";
import { addProject } from "../lib/storage";

const audienceOptions: Array<{
  value: TargetAudience;
  label: string;
  description: string;
  icon: string;
}> = [
  {
    value: "investor",
    label: "投資家向け",
    description: "ROI、成長性、市場規模を重視",
    icon: "💰",
  },
  {
    value: "sales",
    label: "営業・提案向け",
    description: "課題解決とベネフィットを明確化",
    icon: "🤝",
  },
  {
    value: "job-interview",
    label: "就活・面接向け",
    description: "実績と成長ストーリーを強調",
    icon: "🎓",
  },
  {
    value: "internal",
    label: "社内向け",
    description: "効率化とチーム貢献を重視",
    icon: "🏢",
  },
  {
    value: "general",
    label: "一般向け",
    description: "わかりやすさと共感を最優先",
    icon: "📢",
  },
];

const templateOptions: Array<{
  value: TemplateType;
  label: string;
  description: string;
  icon: string;
}> = [
  {
    value: "problem-cause-solution",
    label: "問題→原因→解決",
    description: "コンサル型の論理構成。課題を明確にして解決策を提示",
    icon: "🧩",
  },
  {
    value: "custom",
    label: "カスタム構成",
    description: "自由な構成で作成。AIが最適な流れを提案",
    icon: "✨",
  },
];

export function NewProject() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetAudience, setTargetAudience] =
    useState<TargetAudience>("general");
  const [templateType, setTemplateType] = useState<TemplateType>("custom");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("タイトルと説明を入力してください");
      return;
    }

    const project: Project = {
      id: `project_${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      targetAudience,
      templateType,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      slideOutlines: [],
    };

    addProject(project);
    navigate(`/project/${project.id}/plan`);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="animate-fade-in mb-10">
        <h2 className="text-3xl font-bold mb-2" style={{ color: "#fff" }}>
          新規プロジェクト作成
        </h2>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9375rem" }}>
          まずは資料の目的とターゲットを設定しましょう
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* ── Project Info ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-1">
          <div className="flex items-center gap-2.5 mb-6">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(99, 102, 241, 0.15)",
                border: "1px solid rgba(99, 102, 241, 0.25)",
              }}
            >
              <FileText className="w-4 h-4" style={{ color: "#818cf8" }} />
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
              プロジェクト情報
            </h3>
          </div>

          <div className="space-y-5">
            <div>
              <label className="sf-label">
                資料タイトル <span style={{ color: "#f87171" }}>*</span>
              </label>
              <input
                className="sf-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例：新サービス提案資料、会社説明資料"
                required
              />
            </div>

            <div>
              <label className="sf-label">
                資料の目的・概要 <span style={{ color: "#f87171" }}>*</span>
              </label>
              <p className="sf-hint">AIがこの情報をもとにスライド構成を提案します</p>
              <textarea
                className="sf-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="この資料で何を伝えたいか、どんな目的で作成するかを記入してください"
                required
              />
            </div>
          </div>
        </div>

        {/* ── Target Audience ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-2">
          <div className="flex items-center gap-2.5 mb-6">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(139, 92, 246, 0.15)",
                border: "1px solid rgba(139, 92, 246, 0.25)",
              }}
            >
              <Users className="w-4 h-4" style={{ color: "#a78bfa" }} />
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
              ターゲットオーディエンス
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {audienceOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTargetAudience(option.value)}
                className={`audience-card text-left ${
                  targetAudience === option.value ? "active" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{option.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-semibold text-sm mb-0.5"
                      style={{ color: "#fff" }}
                    >
                      {option.label}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: "rgba(255,255,255,0.4)" }}
                    >
                      {option.description}
                    </div>
                  </div>
                  {targetAudience === option.value && (
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      }}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#fff" }}
                      />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Template ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-3">
          <div className="flex items-center gap-2.5 mb-6">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(167, 139, 250, 0.15)",
                border: "1px solid rgba(167, 139, 250, 0.25)",
              }}
            >
              <Target className="w-4 h-4" style={{ color: "#c4b5fd" }} />
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
              構成テンプレート
            </h3>
          </div>

          <div className="space-y-3">
            {templateOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setTemplateType(option.value)}
                className={`audience-card text-left w-full ${
                  templateType === option.value ? "active" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-xl mt-0.5">{option.icon}</span>
                    <div>
                      <div
                        className="font-semibold text-sm mb-0.5"
                        style={{ color: "#fff" }}
                      >
                        {option.label}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "rgba(255,255,255,0.4)" }}
                      >
                        {option.description}
                      </div>
                    </div>
                  </div>
                  {templateType === option.value && (
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      }}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#fff" }}
                      />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center justify-between pt-2 animate-fade-in animate-fade-in-delay-4">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => navigate("/")}
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={!title.trim() || !description.trim()}
          >
            <Lightbulb className="w-4 h-4" />
            次へ：スライド構成を設計
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
