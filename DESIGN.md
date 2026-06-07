# SpeakEasy 设计思路与开发总结

## 一、为什么做这个产品

### 1.1 问题背景

英语口语练习存在几个核心痛点：

- **缺乏真实对话场景**：背单词、做阅读无法提升口语能力
- **找不到语伴**：真人语伴时间难协调，且容易尴尬
- **反馈不及时**：不知道自己发音哪里有问题，语法哪里错了
- **缺乏系统性**：练习没有记录，无法追踪进步

### 1.2 解决方案

用 AI 扮演对话伙伴，提供：
- 真实场景模拟（面试、点餐、会议等）
- 实时语音交互 + 发音评测
- 语法纠错和正确表达建议
- 课后报告和学习追踪

---

## 二、技术架构设计

### 2.1 整体架构

```
用户 → 浏览器录音 → ASR 语音识别 → LLM 对话 → TTS 语音合成 → 音频播放
                                    ↓
                              发音评测 + 语法纠错
                                    ↓
                              课后报告生成
```

### 2.2 技术选型思考

| 技术 | 选择 | 原因 |
|------|------|------|
| 框架 | Next.js 16 | 全栈框架，前后端一体，部署简单 |
| UI | Tailwind + shadcn/ui | 开发效率高，风格统一 |
| 数据库 | SQLite + Prisma | 轻量级，无需额外部署，Prisma 类型安全 |
| 认证 | NextAuth.js | 支持多种登录方式（GitHub OAuth、邮箱验证码） |
| ASR | OpenAI Whisper / mimo | 双协议适配，通过环境变量切换 |
| TTS | CosyVoice2 / mimo | 双协议适配，支持多种音色 |
| LLM | 双协议适配 | 灵活切换 OpenAI / Anthropic，不被单一供应商锁定 |

### 2.3 模块化设计

将系统拆分为 5 个独立模块：

```
voice-engine/    语音引擎（ASR/TTS）
conversation/    对话业务（场景、人设、轮次控制）
assessment/      评测纠错（发音评分、语法检查）
user-data/       用户数据（积分、历史、排行榜）
report/          报告生成
```

**设计思考**：
- 模块间通过接口通信，降低耦合
- 每个模块可独立测试和替换
- 便于 PR 拆分和团队协作

---

## 三、开发过程中遇到的问题与解决方案

### 3.1 录音格式兼容性问题

**问题**：浏览器 MediaRecorder 默认录制 webm 格式，但部分 ASR 服务（如 mimo）只支持 wav/mp3。

**解决方案**：使用 Web Audio API 在浏览器端将 webm 转换为 wav 格式。

```typescript
// 使用 AudioContext 解码 webm
const audioContext = new AudioContext();
const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

// 提取 PCM 数据并转换为 16-bit
const pcm16 = new Int16Array(pcmData.length);
for (let i = 0; i < pcmData.length; i++) {
  const s = Math.max(-1, Math.min(1, pcmData[i]));
  pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
}

// 添加 WAV 文件头
const wavBlob = arrayBufferToWav(pcm16.buffer, audioBuffer.sampleRate);
```

### 3.2 发音评分 turnIndex 不匹配

**问题**：发音评分接口返回的分数一直是 0，排查发现是 turnIndex 计算错误。

**原因**：前端使用 `totalTurns`（0,1,2），而后端使用 `session.turns.length`（0,2,4，因为包含 user 和 assistant 两种角色）。

**解决方案**：统一使用 reply API 返回的 turnIndex，前端用 `turnIndex - 1` 获取用户消息的索引。

```typescript
const replyResult = await replyConversationAPI({...});
const userTurnIndex = replyResult.turnIndex - 1; // 修正：使用数据库实际索引
```

### 3.3 GitHub OAuth 超时

**问题**：GitHub OAuth 登录经常超时失败。

**解决方案**：在 NextAuth 配置中增加超时时间。

```typescript
GithubProvider({
  clientId: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  httpOptions: { timeout: 10000 }, // 从默认 3.5s 增加到 10s
})
```

### 3.4 头像更新后 Header 不刷新

**问题**：用户修改头像后，顶部导航栏的头像不更新。

**原因**：Header 使用 NextAuth 的 session，但 session 不会自动同步数据库的修改。

**解决方案**：在 NextAuth 的 session callback 中从数据库读取最新的用户信息。

```typescript
async session({ session }) {
  if (session.user?.email) {
    const dbUser = await prisma.user.findFirst({
      where: { email: session.user.email },
    });
    if (dbUser) {
      session.user.name = dbUser.displayName;
      session.user.image = dbUser.avatarUrl;
    }
  }
  return session;
}
```

### 3.5 积分系统未生效

**问题**：完成对话后积分没有增加。

**原因**：结束对话 API 中只调用了报告生成和成就检查，忘记调用积分服务。

**解决方案**：在结束对话时同步调用积分计算。

```typescript
// 计算并奖励积分
const pointsResult = await pointsService.calculateAndAwardPoints(
  session.userId, sessionId, averageScore, session.totalTurns
);
```

### 3.6 mimo ASR 返回多余标签

**问题**：mimo ASR 返回的文本带有 `<think>`、`<chinese>` 等标签。

**解决方案**：使用正则表达式清理这些标签。

```typescript
text = text
  .replace(/<think>[\s\S]*?<\/think>/g, "")
  .replace(/<chinese>[\s\S]*?<\/chinese>/g, "")
  .replace(/<[^>]+>/g, "")
  .replace(/^\d+\.\s*/, "")
  .trim();
```

### 3.7 课后报告生成阻塞用户

**问题**：结束对话时需要等待报告生成，用户体验差。

**解决方案**：改为异步生成，用户可以先离开，稍后在历史记录中查看。

```typescript
// 异步生成报告，不阻塞响应
reportGenerator.generateReport(sessionId).catch(console.error);

// 跳转到历史页面
router.push("/history?report=generating");
```

---

## 四、设计亮点

### 4.1 双协议适配器

ASR 和 TTS 都支持 OpenAI 和 mimo 两种格式，通过环境变量切换，无需改代码。

```typescript
if (provider === "mimo") {
  return transcribeWithMimo(audioBlob, apiKey, baseURL, model);
}
return transcribeWithOpenAI(audioBlob, apiKey, baseURL, model);
```

### 4.2 AI 隐性纠错

不是直接指出用户错误，而是在回复中自然地复述正确表达，让用户在对话中潜移默化学习。

### 4.3 完整的学习闭环

```
选择场景 → 对话练习 → 实时评测 → 课后报告 → 历史记录 → 积分激励 → 成就解锁
```

### 4.4 用户体验细节

- 录音超时自动停止（1 分钟）
- 对话轮次控制（最多 10 轮）
- 对话恢复（支持继续未完成的对话）
- 报告异步生成（不阻塞用户）
- 分页组件（支持自定义每页条数）
- 用户头像展示（对话气泡中显示真实头像）

---

## 五、如果重新做，会改进什么

1. **音频格式**：一开始就用 wav 录音，避免格式转换问题
2. **状态管理**：考虑用 Zustand 替代 useState，减少 prop drilling
3. **错误处理**：统一的错误边界和用户提示
4. **测试覆盖**：添加单元测试和集成测试
5. **性能优化**：SSR 首屏、API 缓存、图片懒加载

---

## 六、总结

这个项目从一个简单的"AI 口语练习"想法，逐步扩展为一个功能完整的产品。开发过程中遇到了很多实际问题，但通过不断调试和优化，最终实现了一个可用的系统。

核心收获：
- 全栈开发能力（前端 + 后端 + 数据库）
- API 设计和协议适配经验
- 用户体验优化的思考
- Git PR 工作流的实践
