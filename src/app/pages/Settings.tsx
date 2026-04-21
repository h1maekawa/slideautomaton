import { useState, useRef } from "react";
import {
  Save,
  Upload,
  Eye,
  EyeOff,
  Palette,
  Key,
  CheckCircle2,
  X,
  ExternalLink,
} from "lucide-react";
import { getSettings, saveSettings } from "../lib/storage";
import { AppSettings } from "../types";

export function Settings() {
  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 2MB制限
      if (file.size > 2 * 1024 * 1024) {
        alert("ファイルサイズは2MB以下にしてください");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({
          ...settings,
          brandSettings: {
            ...settings.brandSettings,
            logo: reader.result as string,
          },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="animate-fade-in mb-10">
        <h2 className="text-3xl font-bold mb-2" style={{ color: "#fff" }}>
          設定
        </h2>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9375rem" }}>
          API設定とブランディングのカスタマイズ
        </p>
      </div>

      <div className="space-y-6">
        {/* ── API Settings ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-1">
          <div className="flex items-center gap-2.5 mb-5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(99, 102, 241, 0.15)",
                border: "1px solid rgba(99, 102, 241, 0.25)",
              }}
            >
              <Key className="w-4 h-4" style={{ color: "#818cf8" }} />
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
              OpenAI API設定
            </h3>
          </div>

          <div>
            <label className="sf-label">APIキー</label>
            <p className="sf-hint">
              OpenAIのAPIキーを入力してください（
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1"
                style={{ color: "#818cf8" }}
              >
                取得はこちら
                <ExternalLink className="w-3 h-3" />
              </a>
              ）
            </p>
            <div className="flex gap-2">
              <input
                className="sf-input flex-1"
                type={showApiKey ? "text" : "password"}
                placeholder="sk-..."
                value={settings.openaiApiKey || ""}
                onChange={(e) =>
                  setSettings({ ...settings, openaiApiKey: e.target.value })
                }
              />
              <button
                className="btn-icon"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <p
              className="text-xs mt-2"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              ※
              APIキーはブラウザのlocalStorageに保存されます。他人と共有しないでください。
            </p>
          </div>
        </div>

        {/* ── Brand Settings ── */}
        <div className="glass-card p-6 animate-fade-in animate-fade-in-delay-2">
          <div className="flex items-center gap-2.5 mb-5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(139, 92, 246, 0.15)",
                border: "1px solid rgba(139, 92, 246, 0.25)",
              }}
            >
              <Palette className="w-4 h-4" style={{ color: "#a78bfa" }} />
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#fff" }}>
              ブランド設定
            </h3>
          </div>

          <div className="space-y-6">
            {/* Logo Upload */}
            <div>
              <label className="sf-label">会社ロゴ</label>
              <p className="sf-hint">スライドに表示されるロゴ画像をアップロード（2MB以下）</p>
              <div className="flex items-center gap-4">
                {settings.brandSettings.logo && (
                  <div
                    className="w-24 h-24 rounded-xl flex items-center justify-center p-3 relative group"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <img
                      src={settings.brandSettings.logo}
                      alt="Logo"
                      className="max-w-full max-h-full object-contain"
                    />
                    <button
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                      style={{
                        background: "rgba(239, 68, 68, 0.9)",
                        color: "#fff",
                      }}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          brandSettings: {
                            ...settings.brandSettings,
                            logo: undefined,
                          },
                        })
                      }
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    className="btn-ghost"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4" />
                    {settings.brandSettings.logo
                      ? "ロゴを変更"
                      : "ロゴをアップロード"}
                  </button>
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="sf-label">プライマリカラー</label>
                <div className="flex gap-2 mt-1">
                  <div
                    className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
                    style={{
                      border: "2px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <input
                      type="color"
                      value={settings.brandSettings.primaryColor}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          brandSettings: {
                            ...settings.brandSettings,
                            primaryColor: e.target.value,
                          },
                        })
                      }
                      className="absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </div>
                  <input
                    className="sf-input flex-1"
                    type="text"
                    value={settings.brandSettings.primaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brandSettings: {
                          ...settings.brandSettings,
                          primaryColor: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="sf-label">セカンダリカラー</label>
                <div className="flex gap-2 mt-1">
                  <div
                    className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
                    style={{
                      border: "2px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <input
                      type="color"
                      value={settings.brandSettings.secondaryColor}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          brandSettings: {
                            ...settings.brandSettings,
                            secondaryColor: e.target.value,
                          },
                        })
                      }
                      className="absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </div>
                  <input
                    className="sf-input flex-1"
                    type="text"
                    value={settings.brandSettings.secondaryColor}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brandSettings: {
                          ...settings.brandSettings,
                          secondaryColor: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Color Preview */}
            <div
              className="p-4 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <p
                className="text-xs font-medium mb-3"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                カラープレビュー
              </p>
              <div className="flex gap-3">
                <div
                  className="w-16 h-16 rounded-xl shadow-lg"
                  style={{
                    backgroundColor: settings.brandSettings.primaryColor,
                    boxShadow: `0 4px 20px ${settings.brandSettings.primaryColor}40`,
                  }}
                />
                <div
                  className="w-16 h-16 rounded-xl shadow-lg"
                  style={{
                    backgroundColor: settings.brandSettings.secondaryColor,
                    boxShadow: `0 4px 20px ${settings.brandSettings.secondaryColor}40`,
                  }}
                />
                <div
                  className="flex-1 h-16 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${settings.brandSettings.primaryColor}, ${settings.brandSettings.secondaryColor})`,
                    boxShadow: `0 4px 20px ${settings.brandSettings.primaryColor}30`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Save Button ── */}
        <div className="flex justify-end pt-2 animate-fade-in animate-fade-in-delay-3">
          <button className="btn-primary" onClick={handleSave}>
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                保存しました！
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                設定を保存
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
