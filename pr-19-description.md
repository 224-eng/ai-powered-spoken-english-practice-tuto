# 添加发音评分 API 路由

## 功能描述
本PR实现发音评分的API端点，用于评估用户发音质量。接收用户语音识别结果和期望文本，返回多维度评分和详细反馈。

## 实现思路
- 新增 `/api/assessment/pronunciation` POST 端点
- 从数据库获取对话上下文（最近6条消息）
- 调用发音评分服务进行评估
- 更新 Turn 表的分数字段
- 返回整体分数、流利度、准确度、完整度等评分结果

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 先调用开始对话 API 获取 sessionId
3. 调用发音评分 API：
```bash
curl -X POST http://localhost:3000/api/assessment/pronunciation -H "Content-Type: application/json" -d "{\"sessionId\": \"你的sessionId\", \"turnIndex\": 1, \"userText\": \"I am a software engineer\", \"expectedText\": \"I am a software developer\"}"
```
4. 验证返回包含 overallScore、fluency、accuracy、completeness