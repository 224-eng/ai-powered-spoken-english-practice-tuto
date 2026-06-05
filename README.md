# SpeakEasy - AI 英语口语陪练

一款 AI 驱动的英语口语练习工具，支持场景对话、实时发音评测、语法纠错与课后报告生成。

## 功能特性

- **场景对话**：提供面试、点餐、会议、酒店、购物等真实场景
- **语音识别**：基于 Whisper 的高精度语音转文字
- **发音评测**：逐词打分，精准定位发音问题
- **语法纠错**：智能识别语法错误并提供正确表达
- **AI 隐性纠错**：AI 在对话中自然复述正确表达，潜移默化学习
- **课后报告**：练习结束自动生成个性化学习报告
- **积分系统**：练习积分累计，激励持续学习
- **历史记录**：查看过往练习记录和报告

## 技术栈

- **框架**：Next.js 16 (App Router) + TypeScript
- **UI**：Tailwind CSS + shadcn/ui
- **数据库**：SQLite + Prisma ORM
- **ASR**：OpenAI Whisper API（兼容 SiliconFlow）
- **TTS**：CosyVoice2（SiliconFlow）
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

### LLM 配置（对话生成）

```bash
# LLM 服务配置（优先级高于 OpenAI 配置）
LLM_API_KEY="your-llm-api-key"
LLM_BASE_URL="https://api.openai.com/v1"
LLM_MODEL="gpt-4o"

# OpenAI 配置（作为备选）
OPENAI_API_KEY="your-openai-api-key"
OPENAI_BASE_URL="https://api.openai.com/v1"
OPENAI_MODEL="gpt-4o"

# Anthropic 配置（可选）
ANTHROPIC_API_KEY="your-anthropic-api-key"
ANTHROPIC_BASE_URL="https://api.anthropic.com"
ANTHROPIC_MODEL="claude-3-5-sonnet-20241022"
```

### ASR 语音识别配置

```bash
# ASR 服务配置（优先级高于 OpenAI 配置）
ASR_API_KEY="your-asr-api-key"
ASR_BASE_URL="https://api.siliconflow.cn/v1"
ASR_MODEL="whisper-1"

# SiliconFlow 配置（作为备选）
SILICONFLOW_API_KEY="your-siliconflow-api-key"
```

### TTS 语音合成配置

```bash
# TTS 服务配置
TTS_API_KEY="your-tts-api-key"
TTS_BASE_URL="https://api.siliconflow.cn/v1"
TTS_MODEL="FunAudioLLM/CosyVoice2-0.5B"
TTS_VOICE="FunAudioLLM/CosyVoice2-0.5B:alex"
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
│   │   └── api/           # API 路由
│   ├── components/        # React 组件
│   │   ├── ui/            # 基础 UI 组件
│   │   ├── conversation/  # 对话相关组件
│   │   ├── assessment/    # 评测相关组件
│   │   └── report/        # 报告相关组件
│   ├── hooks/             # 自定义 Hooks
│   ├── lib/               # 工具库
│   │   ├── prisma.ts      # Prisma 客户端
│   │   ├── openai.ts      # OpenAI 客户端
│   │   ├── anthropic.ts   # Anthropic 客户端
│   │   ├── llm-adapter.ts # LLM 协议适配器
│   │   └── api-client.ts  # API 客户端
│   └── modules/           # 业务模块
│       ├── voice-engine/  # 语音引擎（ASR/TTS）
│       ├── conversation/  # 对话业务
│       ├── assessment/    # 评测纠错
│       ├── user-data/     # 用户数据
│       ├── report/        # 报告生成
│       └── frontier/      # 前沿功能（开发中）
└── .env.local.example     # 环境变量示例
```

## 主要 API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/conversation/start` | POST | 开始对话 |
| `/api/conversation/reply` | POST | 发送消息 |
| `/api/conversation/end` | POST | 结束对话 |
| `/api/voice/transcribe` | POST | 语音识别 |
| `/api/voice/synthesize` | POST | 语音合成 |
| `/api/assessment/pronunciation` | POST | 发音评分 |
| `/api/assessment/grammar` | POST | 语法纠错 |
| `/api/report/[sessionId]` | GET | 获取报告 |
| `/api/user/history` | GET | 历史记录 |
| `/api/user/profile` | GET | 用户信息 |

## 开发命令

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 代码检查
```

## 许可证

MIT
