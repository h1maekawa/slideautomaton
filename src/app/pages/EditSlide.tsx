import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Save,
  ArrowLeft,
  MessageSquare,
  Target,
  HelpCircle,
  Type,
  List,
  BarChart3,
  Layout,
} from "lucide-react";
import { Slide } from "../types";
import { getSlides, updateSlide } from "../lib/storage";

export function EditSlide() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [slide, setSlide] = useState<Slide | null>(null);

  useEffect(() => {
    if (id) {
      const slides = getSlides();
      const found = slides.find((s) => s.id === id);
      if (found) {
        setSlide(found);
      } else {
        navigate("/");
      }
    }
  }, [id, navigate]);

  const handleSave = () => {
    if (slide) {
      updateSlide(slide.id, slide);
      if (slide.projectId && slide.projectId !== "default") {
        navigate(`/project/${slide.projectId}/slides`);
      } else {
        navigate("/");
      }
    }
  };

  if (!slide) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="shimmer-loading h-8 w-48 rounded-lg mb-4" />
        <div className="shimmer-loading h-4 w-64 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div className="flex items-center gap-3">
          <button className="btn-icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-2xl font-bold" style={{ color: "#fff" }}>
            スライドを編集
          </h2>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          <Save className="w-4 h-4" />
          保存
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Edit Form ── */}
        <div className="space-y-5">
          {/* Basic Info */}
          <div className="glass-card p-5 animate-fade-in animate-fade-in-delay-1">
            <h3
              className="font-bold text-sm mb-4 flex items-center gap-2"
              style={{ color: "#a78bfa" }}
            >
              <MessageSquare className="w-4 h-4" />
              基本情報
            </h3>
            <div className="space-y-4">
              <div>
                <label className="sf-label text-xs">伝えたい一言</label>
                <input
                  className="sf-input"
                  value={slide.message}
                  onChange={(e) =>
                    setSlide({ ...slide, message: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="sf-label text-xs">タイトル</label>
                <input
                  className="sf-input"
                  value={slide.title}
                  onChange={(e) =>
                    setSlide({ ...slide, title: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="sf-label text-xs flex items-center gap-1.5">
                  <Target className="w-3 h-3" style={{ color: "#a78bfa" }} />
                  Purpose（目的）
                </label>
                <textarea
                  className="sf-textarea"
                  style={{ minHeight: "4rem" }}
                  value={slide.purpose}
                  onChange={(e) =>
                    setSlide({ ...slide, purpose: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="sf-label text-xs flex items-center gap-1.5">
                  <HelpCircle
                    className="w-3 h-3"
                    style={{ color: "#fbbf24" }}
                  />
                  Why（なぜ重要か）
                </label>
                <textarea
                  className="sf-textarea"
                  style={{ minHeight: "5rem" }}
                  value={slide.why}
                  onChange={(e) =>
                    setSlide({ ...slide, why: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Content Points */}
          <div className="glass-card p-5 animate-fade-in animate-fade-in-delay-2">
            <h3
              className="font-bold text-sm mb-4 flex items-center gap-2"
              style={{ color: "#6ee7b7" }}
            >
              <List className="w-4 h-4" />
              コンテンツ
            </h3>
            <div className="space-y-3">
              {slide.content.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span
                    className="text-xs font-bold w-6 text-center flex-shrink-0"
                    style={{ color: "rgba(255,255,255,0.3)" }}
                  >
                    {index + 1}
                  </span>
                  <input
                    className="sf-input"
                    style={{ padding: "0.625rem 0.875rem" }}
                    value={item}
                    onChange={(e) => {
                      const newContent = [...slide.content];
                      newContent[index] = e.target.value;
                      setSlide({ ...slide, content: newContent });
                    }}
                  />
                  <button
                    className="btn-icon flex-shrink-0"
                    style={{ color: "#f87171", width: "2rem", height: "2rem" }}
                    onClick={() => {
                      const newContent = slide.content.filter(
                        (_, i) => i !== index
                      );
                      setSlide({ ...slide, content: newContent });
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                className="btn-ghost text-xs w-full justify-center py-2"
                onClick={() =>
                  setSlide({ ...slide, content: [...slide.content, ""] })
                }
              >
                + ポイントを追加
              </button>
            </div>
          </div>

          {/* Visual / Layout */}
          <div className="glass-card p-5 animate-fade-in animate-fade-in-delay-3">
            <h3
              className="font-bold text-sm mb-4 flex items-center gap-2"
              style={{ color: "#fbbf24" }}
            >
              <BarChart3 className="w-4 h-4" />
              ビジュアル・レイアウト
            </h3>
            <div className="space-y-4">
              <div>
                <label className="sf-label text-xs">
                  ビジュアル（図解・グラフ）
                </label>
                <textarea
                  className="sf-textarea"
                  style={{ minHeight: "4rem" }}
                  value={slide.visual}
                  onChange={(e) =>
                    setSlide({ ...slide, visual: e.target.value })
                  }
                  placeholder="図解・グラフの説明"
                />
              </div>
              <div>
                <label className="sf-label text-xs flex items-center gap-1.5">
                  <Layout className="w-3 h-3" />
                  レイアウト
                </label>
                <input
                  className="sf-input"
                  value={slide.layout}
                  onChange={(e) =>
                    setSlide({ ...slide, layout: e.target.value })
                  }
                  placeholder="レイアウト構成"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Preview ── */}
        <div className="lg:sticky lg:top-24 h-fit animate-fade-in animate-fade-in-delay-2">
          <div className="glass-card p-5">
            <h3
              className="font-bold text-sm mb-4"
              style={{ color: "rgba(255,255,255,0.6)" }}
            >
              プレビュー
            </h3>
            <div className="slide-preview p-8 flex flex-col">
              {/* Slide Number */}
              <div
                className="text-xs font-medium mb-4"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                #{slide.order + 1}
              </div>

              {/* Title */}
              <h2
                className="text-2xl font-bold mb-2"
                style={{ color: "#fff" }}
              >
                {slide.title || "タイトル未設定"}
              </h2>

              {/* Message */}
              <p
                className="text-sm italic mb-6"
                style={{ color: "rgba(167, 139, 250, 0.8)" }}
              >
                「{slide.message || "メッセージ未設定"}」
              </p>

              {/* Content */}
              <div className="flex-1">
                <ul className="space-y-2.5">
                  {slide.content.map((item, index) =>
                    item ? (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm"
                      >
                        <span
                          className="font-bold mt-0.5"
                          style={{ color: "#6366f1" }}
                        >
                          •
                        </span>
                        <span style={{ color: "rgba(255,255,255,0.8)" }}>
                          {item}
                        </span>
                      </li>
                    ) : null
                  )}
                </ul>
              </div>

              {/* Visual placeholder */}
              {slide.visual && (
                <div
                  className="mt-4 p-3 rounded-lg text-xs"
                  style={{
                    background: "rgba(99, 102, 241, 0.08)",
                    border: "1px solid rgba(99, 102, 241, 0.2)",
                    color: "rgba(255,255,255,0.5)",
                  }}
                >
                  📊 {slide.visual}
                </div>
              )}

              {/* Purpose */}
              {slide.purpose && (
                <div
                  className="mt-3 text-xs"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                >
                  Purpose: {slide.purpose}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
