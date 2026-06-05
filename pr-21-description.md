# 添加语法纠错 API 路由

## 功能描述
本PR实现语法纠错的API端点，用于检测用户英语文本中的语法错误并保存纠错记录。

## 实现思路
- 新增 `/api/assessment/grammar` POST 端点
- 从数据库获取对话上下文（最近6条消息）
- 调用语法纠错服务进行检查
- 将语法错误保存到 GrammarCorrection 表
- 返回纠错结果和整体反馈

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 先调用开始对话 API 获取 sessionId
3. 调用语法纠错 API：
```bash
curl -X POST http://localhost:3000/api/assessment/grammar -H "Content-Type: application/json" -d "{\"sessionId\": \"你的sessionId\", \"turnIndex\": 1, \"text\": \"I goed to the store yesterday\"}"
```
4. 验证返回包含 hasErrors、corrections、overallFeedback