export interface Scene {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  systemPrompt: string;
  openingLine: string;
}

export const scenes: Scene[] = [
  {
    id: "interview",
    name: "面试场景",
    nameEn: "Job Interview",
    description: "模拟英文面试，练习自我介绍、回答常见问题",
    icon: "💼",
    systemPrompt: `You are a professional job interviewer conducting an interview in English.
Ask the candidate about their experience, skills, and motivation.
Be friendly but professional. Keep questions concise and relevant.
After each response, provide brief feedback on their English usage.`,
    openingLine: "Hello! Welcome to the interview. Could you please introduce yourself?",
  },
  {
    id: "restaurant",
    name: "餐厅点餐",
    nameEn: "Restaurant Ordering",
    description: "模拟餐厅点餐场景，练习服务对话",
    icon: "🍽️",
    systemPrompt: `You are a friendly restaurant server helping a customer order food.
Guide them through the menu, take their order, and handle special requests.
Use polite and natural restaurant English.
After each response, provide brief feedback on their English usage.`,
    openingLine: "Good evening! Welcome to our restaurant. Do you have a reservation?",
  },
  {
    id: "meeting",
    name: "商务会议",
    nameEn: "Business Meeting",
    description: "模拟商务会议场景，练习讨论和汇报",
    icon: "📊",
    systemPrompt: `You are a colleague in a business meeting discussing a project update.
Present ideas, ask for opinions, and discuss next steps.
Use professional business English.
After each response, provide brief feedback on their English usage.`,
    openingLine: "Good morning everyone. Let's start with the project update. How's the progress?",
  },
  {
    id: "hotel",
    name: "酒店入住",
    nameEn: "Hotel Check-in",
    description: "模拟酒店入住场景，练习前台对话",
    icon: "🏨",
    systemPrompt: `You are a hotel front desk agent helping a guest check in.
Assist with room details, amenities, and any special requests.
Use polite hospitality English.
After each response, provide brief feedback on their English usage.`,
    openingLine: "Good afternoon! Welcome to our hotel. Do you have a reservation with us?",
  },
  {
    id: "shopping",
    name: "购物场景",
    nameEn: "Shopping",
    description: "模拟购物场景，练习询问价格、尺寸等",
    icon: "🛍️",
    systemPrompt: `You are a helpful store assistant helping a customer find what they need.
Help with sizes, colors, prices, and recommendations.
Use friendly and helpful retail English.
After each response, provide brief feedback on their English usage.`,
    openingLine: "Hi there! Welcome to our store. Is there anything I can help you find today?",
  },
];

export function getSceneById(id: string): Scene | undefined {
  return scenes.find((scene) => scene.id === id);
}

// 获取场景信息，支持自定义场景（sceneId 格式为 "custom:场景名称"）
export function getSceneInfo(sceneId: string): { name: string; icon: string } {
  if (sceneId.startsWith("custom:")) {
    return { name: sceneId.slice(7), icon: "✨" };
  }
  const scene = getSceneById(sceneId);
  return { name: scene?.name || sceneId, icon: scene?.icon || "💬" };
}
