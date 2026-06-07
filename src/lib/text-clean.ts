// 清理 AI 对话回复中的表情、markdown 符号等非口语化内容
export function cleanAIText(text: string): string {
  let cleaned = text;

  // 移除 emoji（Unicode 范围）
  cleaned = cleaned.replace(
    /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu,
    ""
  );

  // 移除 markdown 格式符号
  // **bold** -> bold
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, "$1");
  // *italic* -> italic
  cleaned = cleaned.replace(/\*(.+?)\*/g, "$1");
  // `code` -> code
  cleaned = cleaned.replace(/`(.+?)`/g, "$1");
  // # 标题 -> 标题
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, "");
  // - 列表项 -> 列表项
  cleaned = cleaned.replace(/^[\s]*[-*+]\s+/gm, "");
  // 1. 有序列表
  cleaned = cleaned.replace(/^[\s]*\d+\.\s+/gm, "");

  // 移除多余空行（保留单个换行）
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");

  return cleaned.trim();
}
