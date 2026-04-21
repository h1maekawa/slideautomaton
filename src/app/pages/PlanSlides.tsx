import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Sparkles,
  Plus,
  Trash2,
  GripVertical,
  ArrowRight,
  Edit2,
  Lightbulb,
  Check,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { SlideOutline, Project } from "../types";
import { getProject, updateProject, getSettings } from "../lib/storage";
import { OpenAIService } from "../lib/openai";

const ItemType = "OUTLINE";

interface DraggableOutlineCardProps {
  outline: SlideOutline;
  index: number;
  moveOutline: (fromIndex: number, toIndex: number) => void;
  onUpdate: (id: string, updates: Partial<SlideOutline>) => void;
  onDelete: (id: string) => void;
}

function DraggableOutlineCard({
  outline,
  index,
  moveOutline,
  onUpdate,
  onDelete,
}: DraggableOutlineCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editMessage, setEditMessage] = useState(outline.message);
  const [editNote, setEditNote] = useState(outline.note || "");

  const [{ isDragging }, drag, preview] = useDrag({
    type: ItemType,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ItemType,
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveOutline(item.index, index);
        item.index = index;
      }
    },
  });

  const handleSave = () => {
    if (editMessage.trim()) {
      onUpdate(outline.id, { message: editMessage, note: editNote });
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={(node) => preview(drop(node))}
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      <div className="glass-card p-4">
        <div className="flex items-start gap-3">
          <div ref={drag} className="drag-handle mt-1">
            <GripVertical className="w-4 h-4" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="text-xs font-bold"
                style={{
                  color: "#6366f1",
                  background: "rgba(99, 102, 241, 0.12)",
                  padding: "0.125rem 0.5rem",
                  borderRadius: "0.375rem",
                }}
              >
                #{index + 1}
              </span>
            </div>

            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <label className="sf-label text-xs">伝えたい一言 *</label>
                  <input
                    className="sf-input"
                    value={editMessage}
                    onChange={(e) => setEditMessage(e.target.value)}
                    placeholder="このスライドで伝えたいメッセージ"
                  />
                </div>
                <div>
                  <label className="sf-label text-xs">メモ・役割</label>
                  <textarea
                    className="sf-textarea"
                    style={{ minHeight: "3.5rem" }}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="このスライドの役割や補足"
                  />
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary text-xs py-1.5 px-3" onClick={handleSave}>
                    <Check className="w-3 h-3" />
                    保存
                  </button>
                  <button
                    className="btn-ghost text-xs py-1.5 px-3"
                    onClick={() => {
                      setEditMessage(outline.message);
                      setEditNote(outline.note || "");
                      setIsEditing(false);
                    }}
                  >
                    <X className="w-3 h-3" />
                    キャンセル
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p
                  className="font-medium text-sm"
                  style={{ color: "rgba(255,255,255,0.85)" }}
                >
                  {outline.message}
                </p>
                {outline.note && (
                  <p
                    className="text-xs mt-1"
                    style={{ color: "rgba(255,255,255,0.35)" }}
                  >
                    {outline.note}
                  </p>
                )}
              </>
            )}
          </div>

          {!isEditing && (
            <div className="flex gap-1 flex-shrink-0">
              <button
                className="btn-icon"
                style={{ width: "1.75rem", height: "1.75rem" }}
                onClick={() => setIsEditing(true)}
              >
                <Edit2 className="w-3 h-3" />
              </button>
              <button
                className="btn-icon"
                style={{
                  width: "1.75rem",
                  height: "1.75rem",
                  color: "#f87171",
                }}
                onClick={() => onDelete(outline.id)}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PlanSlides() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [outlines, setOutlines] = useState<SlideOutline[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [slideCount, setSlideCount] = useState(5);

  useEffect(() => {
    if (projectId) {
      const loaded = getProject(projectId);
      if (loaded) {
        setProject(loaded);
        setOutlines(loaded.slideOutlines || []);
      } else {
        navigate("/");
      }
    }
  }, [projectId, navigate]);

  const handleGenerateSuggestions = async () => {
    if (!project) return;

    const settings = getSettings();
    if (!settings.openaiApiKey) {
      alert("OpenAI APIキーが設定されていません。設定画面で設定してください。");
      navigate("/settings");
      return;
    }

    setIsGenerating(true);
    try {
      const service = new OpenAIService(settings.openaiApiKey);
      const suggestions = await service.suggestSlideOutlines(
        project.description,
        project.targetAudience,
        project.templateType,
        slideCount
      );

      const newOutlines: SlideOutline[] = suggestions.map((s, index) => ({
        id: `outline_${Date.now()}_${index}`,
        message: s.message,
        note: s.note,
        order: index,
      }));

      setOutlines(newOutlines);
    } catch (error) {
      alert(
        `構成案の生成に失敗しました: ${
          error instanceof Error ? error.message : "不明なエラー"
        }`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddManual = () => {
    if (!newMessage.trim()) return;

    const newOutline: SlideOutline = {
      id: `outline_${Date.now()}`,
      message: newMessage.trim(),
      order: outlines.length,
    };

    setOutlines([...outlines, newOutline]);
    setNewMessage("");
  };

  const moveOutline = (fromIndex: number, toIndex: number) => {
    const newOutlines = [...outlines];
    const [moved] = newOutlines.splice(fromIndex, 1);
    newOutlines.splice(toIndex, 0, moved);
    setOutlines(newOutlines);
  };

  const handleUpdateOutline = (
    id: string,
    updates: Partial<SlideOutline>
  ) => {
    setOutlines(
      outlines.map((o) => (o.id === id ? { ...o, ...updates } : o))
    );
  };

  const handleDeleteOutline = (id: string) => {
    setOutlines(outlines.filter((o) => o.id !== id));
  };

  const handleSaveAndProceed = () => {
    if (!project || outlines.length === 0) {
      alert("少なくとも1つのスライドメッセージを追加してください");
      return;
    }

    const updatedOutlines = outlines.map((o, index) => ({
      ...o,
      order: index,
    }));
    updateProject(project.id, { slideOutlines: updatedOutlines });

    navigate(`/project/${project.id}/slides`);
  };

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="shimmer-loading h-8 w-48 rounded-lg mb-4" />
        <div className="shimmer-loading h-4 w-64 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* ── Header ── */}
      <div className="animate-fade-in mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: "#fff" }}>
          スライド構成を設計
        </h2>
        <p
          className="mb-5"
          style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9375rem" }}
        >
          各スライドで伝えたい「一言メッセージ」を設計しましょう
        </p>

        {/* Project Info Card */}
        <div
          className="glass-card p-4"
          style={{
            background: "rgba(99, 102, 241, 0.05)",
            borderColor: "rgba(99, 102, 241, 0.15)",
          }}
        >
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 mt-0.5" style={{ color: "#818cf8" }} />
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm mb-0.5" style={{ color: "#fff" }}>
                {project.title}
              </div>
              <div
                className="text-xs mb-2"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                {project.description}
              </div>
              <div className="flex gap-2">
                <span className="badge badge-purple text-[0.625rem]">
                  {project.targetAudience}
                </span>
                <span className="badge badge-blue text-[0.625rem]">
                  {project.templateType}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Generation (empty state) ── */}
      {outlines.length === 0 && (
        <div className="glass-card p-8 mb-6 text-center animate-fade-in animate-fade-in-delay-1"
          style={{ borderStyle: "dashed" }}
        >
          <div
            className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.3)",
            }}
          >
            <Sparkles className="w-8 h-8" style={{ color: "#818cf8" }} />
          </div>
          <h3
            className="text-xl font-bold mb-2"
            style={{ color: "#fff" }}
          >
            AIに構成案を提案してもらう
          </h3>
          <p
            className="text-sm mb-5"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            プロジェクト情報をもとに、効果的なスライド構成を提案します
          </p>

          <div className="max-w-[200px] mx-auto mb-5">
            <label className="sf-label text-xs text-center">
              スライド数の目安
            </label>
            <input
              className="sf-input text-center"
              type="number"
              min="3"
              max="20"
              value={slideCount}
              onChange={(e) => setSlideCount(parseInt(e.target.value) || 5)}
            />
          </div>

          <button
            className="btn-primary mx-auto"
            onClick={handleGenerateSuggestions}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                AI構成案を生成
              </>
            )}
          </button>

          <div
            className="mt-6 pt-6"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <p
              className="text-xs mb-3"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              または、手動で追加
            </p>
            <div className="flex gap-2 max-w-md mx-auto">
              <input
                className="sf-input flex-1"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="伝えたいメッセージ"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddManual();
                  }
                }}
              />
              <button className="btn-ghost" onClick={handleAddManual}>
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Outline List ── */}
      {outlines.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 animate-fade-in animate-fade-in-delay-1">
            <div>
              <h3
                className="text-lg font-bold"
                style={{ color: "#fff" }}
              >
                スライド構成（{outlines.length}枚）
              </h3>
              <p
                className="text-xs"
                style={{ color: "rgba(255,255,255,0.35)" }}
              >
                ドラッグ&ドロップで順序を変更できます
              </p>
            </div>
            <button
              className="btn-ghost text-xs"
              onClick={handleGenerateSuggestions}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              AI再提案
            </button>
          </div>

          <DndProvider backend={HTML5Backend}>
            <div className="space-y-3 mb-5">
              {outlines.map((outline, index) => (
                <DraggableOutlineCard
                  key={outline.id}
                  outline={outline}
                  index={index}
                  moveOutline={moveOutline}
                  onUpdate={handleUpdateOutline}
                  onDelete={handleDeleteOutline}
                />
              ))}
            </div>
          </DndProvider>

          {/* Manual add */}
          <div
            className="glass-card p-4 mb-6"
            style={{ borderStyle: "dashed" }}
          >
            <div className="flex gap-2">
              <input
                className="sf-input flex-1"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="スライドを手動で追加"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddManual();
                  }
                }}
              />
              <button className="btn-ghost" onClick={handleAddManual}>
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <button className="btn-ghost" onClick={() => navigate("/")}>
              後で続ける
            </button>
            <button className="btn-primary" onClick={handleSaveAndProceed}>
              スライド作成を開始
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}

      {/* Tips */}
      {outlines.length > 0 && (
        <div
          className="glass-card p-4 mt-6"
          style={{
            background: "rgba(245, 158, 11, 0.05)",
            borderColor: "rgba(245, 158, 11, 0.15)",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 mt-0.5" style={{ color: "#fbbf24" }} />
            <div>
              <p
                className="font-bold text-xs mb-1"
                style={{ color: "#fbbf24" }}
              >
                💡 設計のコツ
              </p>
              <ul className="space-y-1">
                {[
                  "各スライドのメッセージは1つに絞る",
                  "ストーリーの流れを意識する（導入→展開→結論）",
                  "ターゲットに刺さる表現を心がける",
                ].map((tip, i) => (
                  <li
                    key={i}
                    className="text-xs flex items-start gap-1.5"
                    style={{ color: "rgba(255,255,255,0.45)" }}
                  >
                    <span style={{ color: "#fbbf24" }}>•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
