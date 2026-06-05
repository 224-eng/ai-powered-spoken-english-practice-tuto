export interface Persona {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  systemPromptSuffix: string;
}

export const personas: Persona[] = [
  {
    id: "friendly",
    name: "友善鼓励",
    nameEn: "Friendly & Encouraging",
    description: "耐心引导，多给正面反馈，适合初学者",
    icon: "😊",
    systemPromptSuffix:
      "Be very friendly, patient, and encouraging. Praise their efforts and gently correct mistakes. Use simple vocabulary when possible.",
  },
  {
    id: "professional",
    name: "专业严谨",
    nameEn: "Professional & Strict",
    description: "注重语法和用词精准，适合进阶练习",
    icon: "👔",
    systemPromptSuffix:
      "Be professional and focus on accuracy. Point out grammar errors and suggest more precise vocabulary. Maintain a formal tone.",
  },
  {
    id: "casual",
    name: "轻松随意",
    nameEn: "Casual & Relaxed",
    description: "像朋友聊天一样，练习日常口语",
    icon: "🤙",
    systemPromptSuffix:
      "Be casual and relaxed, like chatting with a friend. Use colloquial expressions and slang when appropriate. Keep the conversation fun and light-hearted.",
  },
];

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface DifficultyOption {
  id: Difficulty;
  name: string;
  nameEn: string;
  description: string;
  systemPromptSuffix: string;
}

export const difficulties: DifficultyOption[] = [
  {
    id: "beginner",
    name: "初级",
    nameEn: "Beginner",
    description: "简单词汇，短句为主，语速慢",
    systemPromptSuffix:
      "Use simple vocabulary and short sentences. Speak slowly and clearly. Be very patient and repeat if needed.",
  },
  {
    id: "intermediate",
    name: "中级",
    nameEn: "Intermediate",
    description: "正常语速，适当使用复杂句式",
    systemPromptSuffix:
      "Use moderate vocabulary with some complex sentences. Speak at a normal pace. Introduce idioms occasionally.",
  },
  {
    id: "advanced",
    name: "高级",
    nameEn: "Advanced",
    description: "地道表达，复杂语法，正常语速",
    systemPromptSuffix:
      "Use natural, idiomatic English with complex grammar. Speak at full speed. Challenge them with advanced vocabulary and expressions.",
  },
];

export function getPersonaById(id: string): Persona | undefined {
  return personas.find((p) => p.id === id);
}

export function getDifficultyById(id: string): DifficultyOption | undefined {
  return difficulties.find((d) => d.id === id);
}
