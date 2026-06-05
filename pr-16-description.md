# 添加结束对话 API

## 功能描述
本PR实现结束对话的API端点，用于标记会话完成并计算对话时长和平均分。

## 实现思路
- 新增 `/api/conversation/end` POST 端点
- 验证会话状态（必须为 active）
- 计算对话时长（秒）
- 计算平均分（基于有评分的轮次）
- 更新会话状态为 completed
- 返回会话统计信息

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 先调用开始对话 API 获取 sessionId
3. 调用结束对话 API：
```bash
curl -X POST http://localhost:3000/api/conversation/end \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\": \"你的sessionId\"}"
```
4. 验证返回包含 status、duration、averageScore