# 实现 Session 仓储和历史记录服务

## 功能描述
本PR实现Session数据访问层和历史记录查询服务，用于管理练习会话数据和查询历史记录。

## 实现思路
- 新增 `session.repository.ts` Session仓储类
  - findById：根据ID查询会话详情
  - findByUserId：分页查询用户会话列表
  - countByUserId：统计用户会话数量
  - updateStatus：更新会话状态
- 新增 `history.service.ts` 历史记录服务
  - getHistory：分页查询历史记录，包含场景信息
  - getSessionDetail：获取会话详情
  - formatDuration：格式化时长显示
- 创建 user-data 模块 barrel 导出

## 测试方式
1. 执行 `npm run dev` 确认无编译错误
2. 后续 PR 将在历史记录页面中使用此服务