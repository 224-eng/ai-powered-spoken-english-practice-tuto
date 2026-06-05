# 添加报告 API 路由

## 功能描述
本PR实现报告查询的API端点，用于获取或生成课后报告。

## 实现思路
- 新增 `/api/report/[sessionId]` GET 端点
- 首先检查数据库是否已有报告
- 如果有，直接返回缓存的报告
- 如果没有，调用报告生成服务创建新报告并保存
- 添加客户端 API 调用函数

## 测试方式
1. 执行 `npm run dev` 启动开发服务器
2. 先完成一次对话练习获取 sessionId
3. 调用报告 API：
```bash
curl http://localhost:3000/api/report/你的sessionId
```
4. 验证返回包含 content、averageScore、totalTurns、duration