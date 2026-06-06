"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LearningPlan } from "@/lib/api-client";
import { updateLearningPlanAPI } from "@/lib/api-client";

interface LearningPlanFormProps {
  plan: LearningPlan;
  onUpdated: (plan: LearningPlan) => void;
}

export function LearningPlanForm({ plan, onUpdated }: LearningPlanFormProps) {
  const [weeklyGoal, setWeeklyGoal] = useState(plan.weeklyGoal);
  const [dailyMinutes, setDailyMinutes] = useState(plan.dailyMinutes);
  const [reminderEnabled, setReminderEnabled] = useState(plan.reminderEnabled);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const updatedPlan = await updateLearningPlanAPI({
        weeklyGoal,
        dailyMinutes,
        reminderEnabled,
      });
      onUpdated(updatedPlan);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-border p-6 space-y-6">
      <h2 className="text-lg font-medium">目标设置</h2>

      {/* 每周练习次数 */}
      <div className="space-y-2">
        <label className="text-sm font-medium">每周练习次数</label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="1"
            max="7"
            value={weeklyGoal}
            onChange={(e) => setWeeklyGoal(Number(e.target.value))}
            className="flex-1"
          />
          <span className="w-12 text-center text-lg font-medium">
            {weeklyGoal}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          建议每周练习 3-5 次，保持学习节奏
        </p>
      </div>

      {/* 每日练习时长 */}
      <div className="space-y-2">
        <label className="text-sm font-medium">每日练习时长（分钟）</label>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={dailyMinutes}
            onChange={(e) => setDailyMinutes(Number(e.target.value))}
            className="flex-1"
          />
          <span className="w-12 text-center text-lg font-medium">
            {dailyMinutes}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          建议每次练习 10-20 分钟，效果最佳
        </p>
      </div>

      {/* 提醒设置 */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">每日提醒</p>
          <p className="text-xs text-muted-foreground">
            开启后将在设定时间提醒你练习
          </p>
        </div>
        <button
          onClick={() => setReminderEnabled(!reminderEnabled)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            reminderEnabled ? "bg-foreground" : "bg-muted"
          }`}
        >
          <div
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
              reminderEnabled ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {/* 错误和成功提示 */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
      {success && (
        <p className="text-sm text-green-600">保存成功</p>
      )}

      {/* 保存按钮 */}
      <Button onClick={handleSave} disabled={isSaving} className="w-full">
        {isSaving ? "保存中..." : "保存设置"}
      </Button>
    </div>
  );
}
