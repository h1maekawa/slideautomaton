import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ArrowLeft,
  Maximize2,
} from "lucide-react";
import { Slide } from "../types";
import { getSlides, getSettings } from "../lib/storage";
import { useNavigate } from "react-router";

export function Preview() {
  const navigate = useNavigate();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const settings = getSettings();

  useEffect(() => {
    const loaded = getSlides().sort((a, b) => a.order - b.order);
    setSlides(loaded);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToNext();
      else if (e.key === "ArrowLeft") goToPrev();
      else if (e.key === "Escape") navigate(-1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, slides.length]);

  const currentSlide = slides[currentIndex];

  const goToNext = () => {
    if (currentIndex < slides.length - 1) setCurrentIndex(currentIndex + 1);
  };
  const goToPrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const primaryColor = settings.brandSettings.primaryColor || "#6366f1";
  const secondaryColor = settings.brandSettings.secondaryColor || "#8b5cf6";

  if (slides.length === 0) {
    return (
      <div
        className="min-h-[80vh] flex items-center justify-center"
      >
        <div className="text-center">
          <h3
            className="text-xl font-bold mb-2"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            プレビューできるスライドがありません
          </h3>
          <p style={{ color: "rgba(255,255,255,0.3)" }}>
            スライドを作成してください
          </p>
          <button
            className="btn-primary mt-6"
            onClick={() => navigate("/create")}
          >
            スライドを作成
          </button>
        </div>
      </div>
    );
  }

  const audienceLabels: Record<string, string> = {
    investor: "投資家向け",
    sales: "営業向け",
    "job-interview": "就活向け",
    internal: "社内向け",
    general: "一般向け",
  };

  return (
    <div
      className="min-h-screen"
      style={{ background: "#060612" }}
    >
      {/* ── Control Bar ── */}
      <div
        className="fixed top-0 left-0 right-0 z-50 px-6 py-3"
        style={{
          background: "rgba(6, 6, 18, 0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="btn-icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3">
              <span
                className="text-sm font-bold"
                style={{ color: "#a78bfa" }}
              >
                {currentIndex + 1} / {slides.length}
              </span>
              <span
                className="text-sm"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                {currentSlide.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn-ghost text-xs"
              onClick={goToPrev}
              disabled={currentIndex === 0}
              style={{
                opacity: currentIndex === 0 ? 0.3 : 1,
                padding: "0.5rem 0.875rem",
              }}
            >
              <ChevronLeft className="w-4 h-4" />
              前へ
            </button>
            <button
              className="btn-ghost text-xs"
              onClick={goToNext}
              disabled={currentIndex === slides.length - 1}
              style={{
                opacity: currentIndex === slides.length - 1 ? 0.3 : 1,
                padding: "0.5rem 0.875rem",
              }}
            >
              次へ
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Slide area ── */}
      <div className="pt-20 pb-8 px-8 min-h-screen flex items-center justify-center">
        <div
          className="w-full max-w-5xl aspect-[16/9] rounded-2xl shadow-2xl p-12 sm:p-16 flex flex-col relative overflow-hidden"
          style={{
            background: `linear-gradient(145deg, #1a1a30, #0e0e20)`,
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow:
              "0 25px 80px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          {/* Logo */}
          {settings.brandSettings.logo && (
            <div className="absolute top-8 right-8 w-16 h-16 sm:w-20 sm:h-20">
              <img
                src={settings.brandSettings.logo}
                alt="Logo"
                className="w-full h-full object-contain"
                style={{ opacity: 0.6 }}
              />
            </div>
          )}

          {/* Slide Number */}
          <div
            className="absolute top-8 left-8 text-xs font-bold"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            #{currentIndex + 1}
          </div>

          {/* Background Glow */}
          <div
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full"
            style={{
              background: `radial-gradient(circle, ${primaryColor}12 0%, transparent 60%)`,
            }}
          />

          {/* Main Content */}
          <div className="relative z-10 flex-1 flex flex-col">
            {/* Audience Badge */}
            <div className="mb-6">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: `${primaryColor}18`,
                  color: primaryColor,
                  border: `1px solid ${primaryColor}30`,
                }}
              >
                {audienceLabels[currentSlide.targetAudience] ||
                  currentSlide.targetAudience}
              </span>
            </div>

            {/* Title */}
            <h1
              className="text-3xl sm:text-5xl font-bold mb-3 leading-tight"
              style={{ color: "#fff" }}
            >
              {currentSlide.title}
            </h1>

            {/* Message */}
            <p
              className="text-base sm:text-xl italic mb-8 font-medium"
              style={{ color: `${primaryColor}cc` }}
            >
              「{currentSlide.message}」
            </p>

            {/* Content area */}
            <div className="flex-1 flex items-start gap-8">
              <div className="flex-1">
                <ul className="space-y-3 sm:space-y-4">
                  {currentSlide.content.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm sm:text-lg"
                    >
                      <span
                        className="font-bold text-xl sm:text-2xl leading-none mt-0.5"
                        style={{ color: secondaryColor }}
                      >
                        •
                      </span>
                      <span style={{ color: "rgba(255,255,255,0.85)" }}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual */}
              {currentSlide.visual && (
                <div
                  className="hidden md:flex w-64 h-44 rounded-xl items-center justify-center text-center p-6"
                  style={{
                    border: `1.5px solid ${primaryColor}40`,
                    background: `${primaryColor}08`,
                  }}
                >
                  <div>
                    <div className="text-3xl mb-2">📊</div>
                    <p
                      className="text-xs font-medium"
                      style={{ color: `${primaryColor}aa` }}
                    >
                      {currentSlide.visual}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 flex justify-between items-end mt-auto">
            <div>
              {currentSlide.purpose && (
                <p
                  className="text-xs font-medium"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                >
                  Purpose: {currentSlide.purpose}
                </p>
              )}
            </div>
            <div
              className="h-1 w-24 rounded-full"
              style={{
                background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Slide thumbnails ── */}
      {slides.length > 1 && (
        <div className="pb-8 px-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentIndex(index)}
                  className="flex-shrink-0 w-24 h-14 rounded-lg text-left p-2 transition-all"
                  style={{
                    background:
                      index === currentIndex
                        ? "rgba(99, 102, 241, 0.2)"
                        : "rgba(255,255,255,0.03)",
                    border:
                      index === currentIndex
                        ? "1.5px solid rgba(99, 102, 241, 0.5)"
                        : "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <p
                    className="text-[0.5rem] font-bold truncate"
                    style={{
                      color:
                        index === currentIndex
                          ? "#a78bfa"
                          : "rgba(255,255,255,0.4)",
                    }}
                  >
                    #{index + 1}
                  </p>
                  <p
                    className="text-[0.5rem] truncate"
                    style={{ color: "rgba(255,255,255,0.3)" }}
                  >
                    {slide.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}