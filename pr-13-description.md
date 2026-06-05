# 实现 LLM 双协议适配器

## 功能描述
本PR实现统一的LLM调用适配器，支持OpenAI和Anthropic两种API协议。通过统一接口，可在对话、评测等场景中灵活切换模型提供商。

## 实现思路
- 新增 `llm-adapter.ts`，封装 `chatCompletion()` 统一函数
- 支持 `provider` 参数选择 "openai" 或 "anthropic"
- 自动处理两种API的差异（如Anthropic的system消息需单独传递）
- 统一返回格式，包含内容、模型信息和token用量
- 默认使用 gpt-4o 和 claude-3-5-sonnet

## 测试方式
1. 执行 `npm run dev` 确认无编译错误
2. 后续PR将在对话API中使用此适配器