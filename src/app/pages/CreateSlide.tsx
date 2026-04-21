import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  Lightbulb,
  Target,
  MessageSquare,
  Zap,
} from "lucide-react";
import { TargetAudience, TemplateType } from "../types";
import { OpenAIService } from "../lib/openai";
import { getSettings, addSlide, getSlides, getProject } from "../lib/storage";

export function CreateSlide() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("projectId");
  const prefilledMessage = searchParams.get("message");

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    message: prefilledMessage || "",
    supplementInfo: "",
    targetAudience: "general" as TargetAudience,
    templateType: "custom" as TemplateType,
  });

  useEffect(() => {
    if (projectId) {
      const project = getProject(projectId);
      if (project) {
        setFormData((prev) => ({
          ...prev,
          targetAudience: project.targetAudience,
          templateType: project.templateType,
        }));
      }
    }
  }, [projectId]);

  const handleGenerate = async () => {
    setError(null);

    if (!formData.message.trim()) {
      setError("「伝えたい一言」を入力してください");
      return;
    }

    const settings = getSettings();
    if (!settings.openaiApiKey) {
      setError(
        "OpenAI APIキーが設定されていません。設定ページで登録してください。"
      );
      return;
    }

    setIsGenerating(true);

    try {
      const service = new OpenAIService(settings.openaiApiKey);
      const generated = await service.generateSlide({
        message: formData.message,
        supplementInfo: formData.supplementInfo,
        targetAudience: formData.targetAudience,
        templateType: formData.templateType,
      });

      // 再生成ロジック: feedbackが「弱い」の場合、自動的に再生成
      if (generated.feedback && generated.feedback.includes("弱い")) {
        const retried = await service.generateSlide({
          message: formData.message,
          supplementInfo:
            (formData.supplementInfo || "") +
            "\n\n【改善指示】前回の生成が弱いと評価されました。より具体的で深い内容にしてください。データや具体例を必ず含めてください。",
          targetAudience: formData.targetAudience,
          templateType: formData.templateType,
        });
        Object.assign(generated, retried);
      }

      const slides = getSlides();
      const newSlide = {
        ...generated,
        id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        projectId: projectId || "default",
        createdAt: Date.now(),
        order: slides.filter((s) => s.projectId === (projectId || "default"))
          .length,
      };

      addSlide(newSlide);

      if (projectId) {
        navigate(`/project/${projectId}/slides`);
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "スライド生成中にエラーが発生しました"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const audienceLabels: Record<string, string> = {
    investor: "投資家向け",
    sales: "営業・顧客向け",
    "job-interview": "就活・面接向け",
    internal: "社内向け",
    general: "一般向け",
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="animate-fade-in mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              boxShadow: "0 4px 20px rgba(99, 102, 241, 0.3)",
            }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold" style={{ color: "#fff" }}>
              新規スライド作成
            </h2>
            <p
              className="text-sm"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              1スライド1メッセージの原則で生成します
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* ── Message Input (Most Important) ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-1 gradient-border">
          <div className="flex items-center gap-2.5 mb-4">
            <MessageSquare className="w-4 h-4" style={{ color: "#818cf8" }} />
            <label className="sf-label" style={{ marginBottom: 0 }}>
              伝えたい一言
              <span style={{ color: "#f87171" }} className="ml-1">
                *
              </span>
            </label>
          </div>
          <p className="sf-hint">
            このスライドで最も伝えたいメッセージを一言で表現してください
          </p>
          <input
            className="sf-input text-lg"
            style={{ fontSize: "1.125rem", padding: "1rem 1.25rem" }}
            placeholder="例: 新製品は市場を3倍に拡大できる"
            value={formData.message}
            onChange={(e) =>
              setFormData({ ...formData, message: e.target.value })
            }
          />
        </div>

        {/* ── Supplement Info ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-2">
          <div className="flex items-center gap-2.5 mb-4">
            <Lightbulb className="w-4 h-4" style={{ color: "#fbbf24" }} />
            <label className="sf-label" style={{ marginBottom: 0 }}>
              補足情報（任意）
            </label>
          </div>
          <p className="sf-hint">
            背景、データ、具体例など、AIが内容を深めるための情報
          </p>
          <textarea
            className="sf-textarea"
            placeholder="例: 現在の市場規模は100億円。競合は3社。当社の技術は特許取得済み。"
            value={formData.supplementInfo}
            onChange={(e) =>
              setFormData({ ...formData, supplementInfo: e.target.value })
            }
          />
        </div>

        {/* ── Target & Template ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in animate-fade-in-delay-3">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4" style={{ color: "#a78bfa" }} />
              <label className="sf-label" style={{ marginBottom: 0 }}>
                ターゲット <span style={{ color: "#f87171" }}>*</span>
              </label>
            </div>
            <select
              className="sf-select"
              value={formData.targetAudience}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetAudience: e.target.value as TargetAudience,
                })
              }
            >
              {Object.entries(audienceLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4" style={{ color: "#fbbf24" }} />
              <label className="sf-label" style={{ marginBottom: 0 }}>
                テンプレート
              </label>
            </div>
            <select
              className="sf-select"
              value={formData.templateType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  templateType: e.target.value as TemplateType,
                })
              }
            >
              <option value="custom">カスタム（自由形式）</option>
              <option value="problem-cause-solution">
                問題→原因→解決（コンサル型）
              </option>
            </select>
          </div>
        </div>

        {/* ── Error ── */}
        {error && (
          <div
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
            }}
          >
            <AlertCircle
              className="w-5 h-5 mt-0.5 flex-shrink-0"
              style={{ color: "#f87171" }}
            />
            <p className="text-sm" style={{ color: "#fca5a5" }}>
              {error}
            </p>
          </div>
        )}

        {/* ── Generate Button ── */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="btn-primary w-full justify-center text-base py-4"
          style={{ fontSize: "1rem" }}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              AIがスライドを生成中...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              スライドを生成
            </>
          )}
        </button>
      </div>

      {/* ── Tips ── */}
      <div
        className="glass-card p-5 mt-8 animate-fade-in animate-fade-in-delay-4"
        style={{
          background: "rgba(99, 102, 241, 0.05)",
          borderColor: "rgba(99, 102, 241, 0.15)",
        }}
      >
        <h4
          className="font-bold text-sm mb-3 flex items-center gap-2"
          style={{ color: "#a78bfa" }}
        >
          <Sparkles className="w-4 h-4" />
          効果的なスライドを作るコツ
        </h4>
        <ul className="space-y-2">
          {[
            "「伝えたい一言」は具体的かつシンプルに",
            "数字やデータがあれば補足情報に含める",
            "ターゲットを明確にすることで刺さる表現になる",
            "生成後、AIフィードバックを確認して改善",
          ].map((tip, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-sm"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              <span style={{ color: "#6366f1" }}>•</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}