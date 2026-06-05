# 添加对话回复 API 和轮次控制

## 功能描述
本PR实现对话回复的API端点，用于处理用户消息并生成AI回复。支持10轮对话限制，超过限制后自动提示结束。

## 实现思路
- 新增 `/api/conversation/reply` POST 端点
- 验证会话状态和轮次限制（最多10轮）
- 构建对话历史和系统提示词（含场景、人设、难度）
- 使用 LLM 适配器生成 AI 回复
- 保存用户消息和 AI 回复到 Turn 表
- 返回回复内容、轮次信息和是否达到最大轮次

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 先调用开始对话 API 获取 sessionId
3. 调用回复 API：
```bash
curl -X POST http://localhost:3000/api/conversation/reply \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\": \"你的sessionId\", \"userMessage\": \"Hello, I am a software engineer.\"}"
```
4. 验证返回包含 reply 和 totalTurns