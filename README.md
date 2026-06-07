# SpeakEasy - AI 英语口语陪练

一款 AI 驱动的英语口语练习工具，支持场景对话、实时发音评测、语法纠错与课后报告生成。
demo视频链接:https://www.bilibili.com/video/BV1g9Et61ExC/?spm_id_from=333.1387.homepage.video_card.click&vd_source=aecdab9d4992c687995d46cef16f51b9

## 功能特性

### 核心功能
- **场景对话**：提供面试、点餐、会议、酒店、购物等真实场景
- **自定义场景**：支持用户创建个性化对话场景，由 AI 自动生成系统提示词和开场白
- **语音识别**：基于 Whisper / mimo 的高精度语音转文字
- **发音评测**：逐词打分，精准定位发音问题
- **语法纠错**：智能识别语法错误并提供正确表达
- **AI 隐性纠错**：AI 在对话中自然复述正确表达，潜移默化学习
- **AI 文本清理**：自动移除 AI 回复中的 emoji 和 markdown 符号，保持纯口语化表达
- **流式输出**：AI 回复支持流式逐字显示，减少等待感
- **翻译功能**：支持将 AI 英文回复翻译成中文，辅助理解
- **课后报告**：练习结束自动生成个性化学习报告
- **积分系统**：练习积分累计，激励持续学习

### 用户系统
- **用户登录**：支持 GitHub OAuth 和邮箱验证码登录
- **个人资料**：自定义头像和显示名称
- **对话恢复**：支持继续未完成的对话

### 学习管理
- **学习计划**：设置每周目标和每日练习时长
- **历史记录**：查看过往练习记录和报告
- **排行榜**：用户积分排名
- **成就系统**：解锁成就徽章
- **数据导出**：导出练习数据为 CSV / TXT 报告

### 设置
- **前端设置页面**：支持在网页上直接配置 LLM / ASR / TTS 的 API Key、Base URL、Model 等参数，无需手动编辑 .env 文件（数据库优先，env 回退）

## 技术栈

- **框架**：Next.js 16 (App Router) + TypeScript
- **UI**：Tailwind CSS + shadcn/ui
- **数据库**：SQLite + Prisma ORM
- **认证**：NextAuth.js（GitHub OAuth + 邮箱登录）
- **ASR**：OpenAI Whisper / mimo-v2.5-asr（可切换）
- **TTS**：CosyVoice2 / mimo-v2.5-tts（可切换）
- **LLM**：支持 OpenAI 和 Anthropic 协议的任意模型

## 安装步骤

### 1. 克隆仓库

```bash
git clone git@gitee.com:aa88888_8/xiniyun_-ai-powered-spoken-english-practice-tutor.git
cd xiniyun_-ai-powered-spoken-english-practice-tutor
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制环境变量示例文件：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件，填入你的 API 配置（见下方"环境变量配置"）。

### 4. 初始化数据库

```bash
npx prisma migrate dev
npx prisma db seed
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 开始使用。

## 环境变量配置

在 `.env.local` 文件中配置以下环境变量：

### 数据库

```bash
DATABASE_URL="file:./dev.db"
```

### NextAuth 认证配置

```bash
# GitHub OAuth
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# NextAuth
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# SMTP 邮箱（邮箱验证码登录）
SMTP_HOST="smtp.qq.com"
SMTP_PORT="465"
SMTP_USER="your-email@qq.com"
SMTP_PASS="your-smtp-password"
```

### LLM 配置（对话生成）

```bash
# LLM 服务配置（优先级高于 OpenAI 配置）
LLM_API_KEY="your-llm-api-key"
LLM_BASE_URL="https://api.openai.com/v1"
LLM_MODEL="gpt-4o"

# OpenAI 配置（作为备选）
OPENAI_API_KEY="your-openai-api-key"
OPENAI_BASE_URL="https://api.openai.com/v1"

# Anthropic 配置（可选）
ANTHROPIC_API_KEY="your-anthropic-api-key"
```

### ASR 语音识别配置

```bash
# 提供商选择：openai（默认）或 mimo
ASR_PROVIDER="openai"

# ASR 服务配置
ASR_API_KEY="your-asr-api-key"
ASR_BASE_URL="https://api.siliconflow.cn/v1"
ASR_MODEL="FunAudioLLM/SenseVoiceSmall"

# mimo 配置示例
# ASR_PROVIDER="mimo"
# ASR_BASE_URL="https://token-plan-cn.xiaomimimo.com/v1"
# ASR_MODEL="mimo-v2.5-asr"
```

### TTS 语音合成配置

```bash
# 提供商选择：openai（默认）或 mimo
TTS_PROVIDER="openai"

# TTS 服务配置
TTS_API_KEY="your-tts-api-key"
TTS_BASE_URL="https://api.siliconflow.cn/v1"
TTS_MODEL="FunAudioLLM/CosyVoice2-0.5B"
TTS_VOICE="FunAudioLLM/CosyVoice2-0.5B:alex"

# mimo 配置示例
# TTS_PROVIDER="mimo"
# TTS_VOICE="Mia"
```

### 环境变量优先级

- **LLM**：`LLM_API_KEY` > `OPENAI_API_KEY`
- **ASR**：`ASR_API_KEY` > `SILICONFLOW_API_KEY` > `OPENAI_API_KEY`
- **TTS**：`TTS_API_KEY` > `SILICONFLOW_API_KEY` > `OPENAI_API_KEY`

## 项目结构

```
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 数据库种子数据
├── src/
│   ├── app/               # Next.js App Router 页面
│   │   ├── page.tsx       # 首页（场景选择）
│   │   ├── practice/      # 练习页面
│   │   ├── report/        # 报告页面
│   │   ├── history/       # 历史记录
│   │   ├── profile/       # 个人主页
│   │   ├── leaderboard/   # 排行榜
│   │   ├── achievement/   # 成就系统
│   │   ├── learning-plan/ # 学习计划
│   │   ├── settings/      # 前端设置页面
│   │   └── api/           # API 路由
│   ├── components/        # React 组件
│   │   ├── ui/            # 基础 UI 组件
│   │   ├── conversation/  # 对话相关组件
│   │   ├── assessment/    # 评测相关组件
│   │   ├── report/        # 报告相关组件
│   │   └── export/        # 导出相关组件
│   ├── hooks/             # 自定义 Hooks
│   ├── lib/               # 工具库
│   │   ├── prisma.ts      # Prisma 客户端
│   │   ├── auth.ts        # NextAuth 配置
│   │   ├── session.ts     # 会话管理
│   │   ├── llm-adapter.ts # LLM 协议适配器
│   │   ├── settings.ts    # 动态配置管理
│   │   ├── text-clean.ts  # AI 文本清理工具
│   │   └── api-client.ts  # API 客户端
│   └── modules/           # 业务模块
│       ├── voice-engine/  # 语音引擎（ASR/TTS）
│       ├── conversation/  # 对话业务
│       ├── assessment/    # 评测纠错
│       ├── user-data/     # 用户数据
│       ├── report/        # 报告生成
│       └── achievement/   # 成就系统
└── .env.local.example     # 环境变量示例
```

## 主要 API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/auth/[...nextauth]` | * | 认证相关 |
| `/api/conversation/start` | POST | 开始对话（支持自定义场景） |
| `/api/conversation/reply` | POST | 发送消息 |
| `/api/conversation/reply-stream` | POST | 发送消息（流式 SSE） |
| `/api/conversation/end` | POST | 结束对话 |
| `/api/conversation/active` | GET | 活跃会话 |
| `/api/settings` | GET/PUT | API 配置管理 |
| `/api/translate` | POST | 文本翻译 |
| `/api/voice/transcribe` | POST | 语音识别 |
| `/api/voice/synthesize` | POST | 语音合成 |
| `/api/assessment/pronunciation` | POST | 发音评分 |
| `/api/assessment/grammar` | POST | 语法纠错 |
| `/api/report/[sessionId]` | GET | 获取报告 |
| `/api/user/profile` | GET | 用户信息 |
| `/api/user/history` | GET | 历史记录 |
| `/api/learning-plan` | GET/PUT | 学习计划 |
| `/api/leaderboard` | GET | 排行榜 |
| `/api/achievement` | GET | 成就列表 |
| `/api/export/csv` | GET | 导出 CSV |
| `/api/export/pdf` | GET | 导出报告 |

## 开发命令

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 代码检查
```

## 许可证

MIT
