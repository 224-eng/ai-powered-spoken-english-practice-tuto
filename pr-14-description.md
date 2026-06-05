# 添加开始对话 API 和会话创建

## 功能描述
本PR实现开始对话的API端点，用于创建新的练习会话。用户选择场景、人设和难度后，调用此API创建会话记录并获取AI开场白。

## 实现思路
- 新增 `/api/conversation/start` POST 端点
- 验证场景、人设、难度配置是否存在
- 在数据库中创建 Session 记录
- 使用 LLM 适配器生成 AI 开场白
- 将开场白保存到 Turn 表
- 返回会话ID、开场白和配置信息

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 使用 curl 或 Postman 测试 API：
```bash
curl -X POST http://localhost:3000/api/conversation/start \
  -H "Content-Type: application/json" \
  -d '{"sceneId": "interview", "personaId": "friendly", "difficultyId": "intermediate"}'
```
3. 验证返回包含 sessionId 和 openingLine