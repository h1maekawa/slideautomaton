import { useNavigate } from "react-router";
import { Home, ArrowLeft } from "lucide-react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <div className="text-center">
        <h2
          className="text-6xl font-bold mb-4 gradient-text"
        >
          404
        </h2>
        <p
          className="text-lg mb-2"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          ページが見つかりませんでした
        </p>
        <p
          className="text-sm mb-8"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          お探しのページは存在しないか、移動した可能性があります。
        </p>
        <div className="flex gap-3 justify-center">
          <button className="btn-ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" />
            戻る
          </button>
          <button className="btn-primary" onClick={() => navigate("/")}>
            <Home className="w-4 h-4" />
            ダッシュボードへ
          </button>
        </div>
      </div>
    </div>
  );
}
