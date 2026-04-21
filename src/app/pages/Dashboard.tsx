import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Plus,
  Trash2,
  Edit,
  FolderOpen,
  Calendar,
  Users,
  Sparkles,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import { Project } from "../types";
import { getProjects, deleteProject, getSlides } from "../lib/storage";

export function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    const loaded = getProjects().sort((a, b) => b.updatedAt - a.updatedAt);
    setProjects(loaded);
  };

  const handleDelete = (id: string) => {
    if (confirm("このプロジェクトと関連するスライドをすべて削除しますか？")) {
      deleteProject(id);
      loadProjects();
    }
  };

  const getProjectSlideCount = (projectId: string): number => {
    return getSlides().filter((s) => s.projectId === projectId).length;
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getAudienceLabel = (audience: string): string => {
    const labels: Record<string, string> = {
      investor: "投資家",
      sales: "営業",
      "job-interview": "就活",
      internal: "社内",
      general: "一般",
    };
    return labels[audience] || audience;
  };

  const getAudienceEmoji = (audience: string): string => {
    const emojis: Record<string, string> = {
      investor: "💰",
      sales: "🤝",
      "job-interview": "🎓",
      internal: "🏢",
      general: "📢",
    };
    return emojis[audience] || "📄";
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* ── Hero Section ── */}
      <div className="animate-fade-in mb-12">
        <div className="flex items-end justify-between">
          <div>
            <h2
              className="text-4xl font-bold mb-2"
              style={{ color: "#fff" }}
            >
              マイプロジェクト
            </h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9375rem" }}>
              「1スライド＝1メッセージ」で伝わる資料を作る
            </p>
          </div>
          <Link to="/project/new">
            <button className="btn-primary">
              <Plus className="w-4 h-4" />
              新規プロジェクト
            </button>
          </Link>
        </div>
      </div>

      {/* ── Stats ── */}
      {projects.length > 0 && (
        <div
          className="grid grid-cols-3 gap-4 mb-10 animate-fade-in animate-fade-in-delay-1"
        >
          {[
            {
              label: "プロジェクト数",
              value: projects.length,
              icon: FolderOpen,
              color: "#6366f1",
            },
            {
              label: "総スライド数",
              value: getSlides().length,
              icon: BarChart3,
              color: "#8b5cf6",
            },
            {
              label: "最終更新",
              value: formatDate(projects[0]?.updatedAt || Date.now()),
              icon: Calendar,
              color: "#a78bfa",
              isText: true,
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass-card flex items-center gap-4 p-4"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: `${stat.color}18`,
                  border: `1px solid ${stat.color}30`,
                }}
              >
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div>
                <p
                  className="text-xs font-medium"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {stat.label}
                </p>
                <p
                  className="text-lg font-bold"
                  style={{ color: "#fff" }}
                >
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Empty State ── */}
      {projects.length === 0 ? (
        <div
          className="animate-fade-in animate-fade-in-delay-2 text-center py-20"
        >
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center"
            style={{
              background: "rgba(99, 102, 241, 0.1)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
            }}
          >
            <Sparkles
              className="w-10 h-10"
              style={{ color: "#6366f1" }}
            />
          </div>
          <h3
            className="text-2xl font-bold mb-3"
            style={{ color: "#fff" }}
          >
            最初のプロジェクトを作成しましょう
          </h3>
          <p
            className="mb-8 max-w-md mx-auto"
            style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9375rem" }}
          >
            1スライド1メッセージの原則で、伝わる資料を作成します。AIがスライド構成の提案から内容の深掘りまでサポートします。
          </p>
          <Link to="/project/new">
            <button className="btn-primary text-base px-8 py-3">
              <Sparkles className="w-5 h-5" />
              プロジェクトを作成
            </button>
          </Link>
        </div>
      ) : (
        /* ── Project Grid ── */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project, idx) => {
            const slideCount = getProjectSlideCount(project.id);
            const totalPlanned = project.slideOutlines.length;
            const progress =
              totalPlanned > 0
                ? Math.round((slideCount / totalPlanned) * 100)
                : 0;

            return (
              <div
                key={project.id}
                className="glass-card p-6 cursor-pointer animate-fade-in"
                style={{ animationDelay: `${idx * 0.08}s`, opacity: 0 }}
                onClick={() => {
                  window.location.href = `/project/${project.id}/slides`;
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-xl">
                        {getAudienceEmoji(project.targetAudience)}
                      </span>
                      <h3
                        className="font-bold text-base truncate"
                        style={{ color: "#fff" }}
                      >
                        {project.title}
                      </h3>
                    </div>
                    <p
                      className="text-sm line-clamp-2 mb-4"
                      style={{ color: "rgba(255,255,255,0.4)" }}
                    >
                      {project.description}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="badge badge-purple">
                        <Users className="w-3 h-3" />
                        {getAudienceLabel(project.targetAudience)}
                      </span>
                      <span className="badge badge-green">
                        {slideCount}/{totalPlanned} スライド
                      </span>
                    </div>
                  </div>

                  <div
                    className="flex gap-1 ml-3 flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link to={`/project/${project.id}/plan`}>
                      <button className="btn-icon">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    </Link>
                    <button
                      className="btn-icon"
                      onClick={() => handleDelete(project.id)}
                      style={{ color: "#f87171" }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                {totalPlanned > 0 && (
                  <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="text-xs font-medium"
                        style={{ color: "rgba(255,255,255,0.4)" }}
                      >
                        進捗
                      </span>
                      <span
                        className="text-xs font-bold"
                        style={{ color: "#a78bfa" }}
                      >
                        {progress}%
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div
                  className="flex items-center justify-between mt-4 pt-3"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <div className="flex items-center gap-1.5">
                    <Calendar
                      className="w-3 h-3"
                      style={{ color: "rgba(255,255,255,0.25)" }}
                    />
                    <span
                      className="text-xs"
                      style={{ color: "rgba(255,255,255,0.25)" }}
                    >
                      {formatDate(project.updatedAt)}
                    </span>
                  </div>
                  <ArrowRight
                    className="w-4 h-4"
                    style={{ color: "rgba(255,255,255,0.15)" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}