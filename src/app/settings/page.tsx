"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SettingsData {
  [key: string]: string;
}

const SECTIONS = [
  {
    title: "LLM 对话配置",
    description: "用于 AI 对话生成、发音评分、语法纠错",
    fields: [
      { key: "llm_provider", label: "提供商", type: "select", options: ["openai", "anthropic"] },
      { key: "llm_api_key", label: "API Key", type: "password", placeholder: "sk-..." },
      { key: "llm_base_url", label: "Base URL", type: "text", placeholder: "https://api.openai.com/v1" },
      { key: "llm_model", label: "模型", type: "text", placeholder: "gpt-4o" },
    ],
  },
  {
    title: "ASR 语音识别配置",
    description: "用于将语音转换为文字",
    fields: [
      { key: "asr_provider", label: "提供商", type: "select", options: ["openai", "mimo"] },
      { key: "asr_api_key", label: "API Key", type: "password", placeholder: "sk-..." },
      { key: "asr_base_url", label: "Base URL", type: "text", placeholder: "https://api.openai.com/v1" },
      { key: "asr_model", label: "模型", type: "text", placeholder: "whisper-1" },
    ],
  },
  {
    title: "TTS 语音合成配置",
    description: "用于将文字转换为语音",
    fields: [
      { key: "tts_provider", label: "提供商", type: "select", options: ["openai", "mimo"] },
      { key: "tts_api_key", label: "API Key", type: "password", placeholder: "sk-..." },
      { key: "tts_base_url", label: "Base URL", type: "text", placeholder: "https://api.openai.com/v1" },
      { key: "tts_model", label: "模型", type: "text", placeholder: "tts-1" },
      { key: "tts_voice", label: "音色", type: "text", placeholder: "alloy" },
    ],
  },
];

export default function SettingsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth(true);
  const [settings, setSettings] = useState<SettingsData>({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/settings");
        const result = await response.json();
        if (result.success) {
          setSettings(result.data);
        }
      } catch (err) {
        console.error("加载配置失败:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [isAuthenticated]);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleApiKeyChange = (key: string, value: string) => {
    setApiKeyInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (sectionTitle: string, fields: typeof SECTIONS[0]["fields"]) => {
    setSavingSection(sectionTitle);

    try {
      const data: Record<string, string> = {};
      for (const field of fields) {
        if (field.type === "password") {
          // API Key 只在用户输入了新值时才更新
          if (apiKeyInputs[field.key]) {
            data[field.key] = apiKeyInputs[field.key];
          }
        } else {
          data[field.key] = settings[field.key] || "";
        }
      }

      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (result.success) {
        toast.success("配置已保存");
        // 清空 API Key 输入框
        const newApiKeyInputs = { ...apiKeyInputs };
        for (const field of fields) {
          if (field.type === "password") {
            delete newApiKeyInputs[field.key];
          }
        }
        setApiKeyInputs(newApiKeyInputs);
        // 重新加载配置以获取脱敏后的 key
        const refreshResponse = await fetch("/api/settings");
        const refreshResult = await refreshResponse.json();
        if (refreshResult.success) {
          setSettings(refreshResult.data);
        }
      } else {
        toast.error(result.error || "保存失败");
      }
    } catch (err) {
      toast.error("保存失败");
    } finally {
      setSavingSection(null);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">API 配置</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          配置 LLM、语音识别、语音合成的 API 参数。留空则使用环境变量默认值。
        </p>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.title} className="space-y-4 rounded-lg border border-border p-6">
          <div>
            <h2 className="text-lg font-medium">{section.title}</h2>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </div>

          <div className="space-y-4">
            {section.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-sm font-medium">{field.label}</label>
                {field.type === "select" ? (
                  <select
                    value={settings[field.key] || ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">使用环境变量默认值</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === "password" ? (
                  <div className="space-y-1">
                    <input
                      type="password"
                      value={apiKeyInputs[field.key] || ""}
                      onChange={(e) => handleApiKeyChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                    />
                    {settings[field.key] && (
                      <p className="text-xs text-muted-foreground">
                        当前值: {settings[field.key]}
                      </p>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={settings[field.key] || ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => handleSave(section.title, section.fields)}
              disabled={savingSection === section.title}
            >
              {savingSection === section.title ? "保存中..." : "保存"}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
