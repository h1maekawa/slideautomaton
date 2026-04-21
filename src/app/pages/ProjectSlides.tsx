import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import {
  Plus,
  Trash2,
  Edit,
  GripVertical,
  AlertCircle,
  ArrowLeft,
  Settings,
  Eye,
  MessageSquare,
  HelpCircle,
  Target,
  Sparkles,
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Slide, Project } from "../types";
import {
  getSlides,
  deleteSlide,
  reorderSlides,
  getProject,
} from "../lib/storage";

const ItemType = "SLIDE";

interface DraggableSlideCardProps {
  slide: Slide;
  index: number;
  moveSlide: (fromIndex: number, toIndex: number) => void;
  onDelete: (id: string) => void;
  projectId: string;
}

function DraggableSlideCard({
  slide,
  index,
  moveSlide,
  onDelete,
  projectId,
}: DraggableSlideCardProps) {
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
        moveSlide(item.index, index);
        item.index = index;
      }
    },
  });

  const getStrengthStyle = (feedback: string) => {
    if (feedback.includes("強い"))
      return { className: "strength-strong", label: "強い" };
    if (feedback.includes("弱い"))
      return { className: "strength-weak", label: "弱い" };
    return { className: "strength-normal", label: "普通" };
  };

  const strength = slide.feedback ? getStrengthStyle(slide.feedback) : null;

  return (
    <div
      ref={(node) => preview(drop(node))}
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      <div className="glass-card p-5">
        <div className="flex items-start gap-4">
          {/* Drag Handle */}
          <div ref={drag} className="drag-handle mt-1">
            <GripVertical className="w-5 h-5" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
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
                  <span className="badge badge-purple text-[0.6875rem]">
                    {slide.targetAudience}
                  </span>
                </div>
                <h3
                  className="font-bold text-base mb-1"
                  style={{ color: "#fff" }}
                >
                  {slide.title}
                </h3>
                <p
                  className="text-sm italic"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  「{slide.message}」
                </p>
              </div>

              <div className="flex gap-1 ml-3 flex-shrink-0">
                <Link to={`/edit/${slide.id}`}>
                  <button className="btn-icon">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </Link>
                <button
                  className="btn-icon"
                  onClick={() => onDelete(slide.id)}
                  style={{ color: "#f87171" }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Purpose & Why */}
            <div
              className="space-y-2 mb-3 p-3 rounded-lg"
              style={{ background: "rgba(255,255,255,0.02)" }}
            >
              <div className="flex items-start gap-2 text-sm">
                <Target
                  className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                  style={{ color: "#a78bfa" }}
                />
                <div>
                  <span
                    className="font-medium text-xs"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    Purpose
                  </span>
                  <p style={{ color: "rgba(255,255,255,0.7)" }}>
                    {slide.purpose}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <HelpCircle
                  className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                  style={{ color: "#fbbf24" }}
                />
                <div>
                  <span
                    className="font-medium text-xs"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    Why
                  </span>
                  <p style={{ color: "rgba(255,255,255,0.7)" }}>
                    {slide.why}
                  </p>
                </div>
              </div>
            </div>

            {/* Feedback */}
            {slide.feedback && strength && (
              <div className={strength.className}>
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-xs">
                      AIフィードバック
                    </span>
                    <p className="text-sm mt-0.5">{slide.feedback}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectSlides() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);

  useEffect(() => {
    if (projectId) {
      const loaded = getProject(projectId);
      if (loaded) {
        setProject(loaded);
        loadSlides();
      } else {
        navigate("/");
      }
    }
  }, [projectId, navigate]);

  const loadSlides = () => {
    if (projectId) {
      const allSlides = getSlides();
      const projectSlides = allSlides
        .filter((s) => s.projectId === projectId)
        .sort((a, b) => a.order - b.order);
      setSlides(projectSlides);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("このスライドを削除しますか？")) {
      deleteSlide(id);
      loadSlides();
    }
  };

  const moveSlide = (fromIndex: number, toIndex: number) => {
    const newSlides = [...slides];
    const [movedSlide] = newSlides.splice(fromIndex, 1);
    newSlides.splice(toIndex, 0, movedSlide);
    setSlides(newSlides);
    reorderSlides(newSlides);
  };

  if (!project) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12 text-center">
        <div className="shimmer-loading h-8 w-48 rounded-lg mx-auto mb-4" />
        <div className="shimmer-loading h-4 w-64 rounded-lg mx-auto" />
      </div>
    );
  }

  const remainingOutlines = project.slideOutlines.filter(
    (outline) => !slides.some((s) => s.message === outline.message)
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* ── Header ── */}
      <div className="animate-fade-in mb-8">
        <div className="flex items-center gap-3 mb-4">
          <button className="btn-icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <h2
              className="text-2xl font-bold truncate"
              style={{ color: "#fff" }}
            >
              {project.title}
            </h2>
            <p
              className="text-sm truncate"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              {project.description}
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Link to={`/project/${project.id}/plan`}>
              <button className="btn-ghost text-sm">
                <Settings className="w-4 h-4" />
                構成を編集
              </button>
            </Link>
            <Link to="/preview">
              <button className="btn-ghost text-sm">
                <Eye className="w-4 h-4" />
                プレビュー
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Remaining Outlines ── */}
      {remainingOutlines.length > 0 && (
        <div
          className="glass-card p-5 mb-6 animate-fade-in animate-fade-in-delay-1"
          style={{
            background: "rgba(99, 102, 241, 0.05)",
            borderColor: "rgba(99, 102, 241, 0.15)",
          }}
        >
          <h3
            className="font-bold text-sm mb-3 flex items-center gap-2"
            style={{ color: "#a78bfa" }}
          >
            <Sparkles className="w-4 h-4" />
            作成予定のスライド（{remainingOutlines.length}枚）
          </h3>
          <div className="space-y-2">
            {remainingOutlines.map((outline) => (
              <div
                key={outline.id}
                className="flex items-start justify-between p-3 rounded-lg"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div className="flex-1 min-w-0 mr-3">
                  <p
                    className="font-medium text-sm"
                    style={{ color: "rgba(255,255,255,0.8)" }}
                  >
                    {outline.message}
                  </p>
                  {outline.note && (
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: "rgba(255,255,255,0.35)" }}
                    >
                      {outline.note}
                    </p>
                  )}
                </div>
                <Link
                  to={`/create?projectId=${projectId}&message=${encodeURIComponent(
                    outline.message
                  )}`}
                >
                  <button
                    className="btn-ghost text-xs py-1.5 px-3"
                    style={{ fontSize: "0.75rem" }}
                  >
                    <Plus className="w-3 h-3" />
                    作成
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Slides Header ── */}
      <div className="flex items-center justify-between mb-5 animate-fade-in animate-fade-in-delay-2">
        <div>
          <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
            作成済みスライド（{slides.length}枚）
          </h3>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            ドラッグ&ドロップで順序を変更できます
          </p>
        </div>
        <Link to={`/create?projectId=${projectId}`}>
          <button className="btn-primary">
            <Plus className="w-4 h-4" />
            新規作成
          </button>
        </Link>
      </div>

      {/* ── Slides List ── */}
      {slides.length === 0 ? (
        <div className="text-center py-16 animate-fade-in animate-fade-in-delay-3">
          <div
            className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <MessageSquare
              className="w-8 h-8"
              style={{ color: "rgba(255,255,255,0.2)" }}
            />
          </div>
          <h4
            className="text-lg font-bold mb-2"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            スライドがありません
          </h4>
          <p
            className="text-sm mb-6"
            style={{ color: "rgba(255,255,255,0.3)" }}
          >
            最初のスライドを作成してみましょう
          </p>
          <Link to={`/create?projectId=${projectId}`}>
            <button className="btn-primary">
              <Sparkles className="w-4 h-4" />
              スライドを作成
            </button>
          </Link>
        </div>
      ) : (
        <DndProvider backend={HTML5Backend}>
          <div className="space-y-4">
            {slides.map((slide, index) => (
              <DraggableSlideCard
                key={slide.id}
                slide={slide}
                index={index}
                moveSlide={moveSlide}
                onDelete={handleDelete}
                projectId={projectId!}
              />
            ))}
          </div>
        </DndProvider>
      )}
    </div>
  );
}
