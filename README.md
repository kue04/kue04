<img src="assets/hero.svg" width="100%" alt="kue04：从噪声里，拾起有用的东西。I build LLM apps that show their work.">

### 我做会给出证据的 AI 应用

信息太多，模型会编。我关心三件事：系统怎么从一堆噪声里找到真正相关的东西，怎么证明自己找对了，找不到的时候怎么老实说"不知道"。

*Too much information, and models that make things up. I build LLM systems that find what actually matters, prove it with evidence, and say "I don't know" when they should.*

<br>

### 在做的东西 / What I'm building

<table>
  <tr>
    <td width="30%" valign="top"><b><a href="https://github.com/kue04/llm-customer-service">llm-customer-service</a></b><br><sub>Python, FastAPI, PostgreSQL<br>前端 <a href="https://github.com/kue04/takeout-rag-support-frontend">takeout-rag-support-frontend</a></sub></td>
    <td valign="top">外卖售后客服 RAG：每个回答都带引用，证据不够就追问，答不了就转人工。<br><sub>Hybrid retrieval (FAISS + FTS5 + RRF), reranking, grounding checks, tenant isolation, and a ledger of every model call.</sub></td>
  </tr>
  <tr>
    <td valign="top"><b><a href="https://github.com/kue04/LifeOps">LifeOps</a></b><br><sub>Python, LangGraph, React<br>前端 <a href="https://github.com/kue04/lifeops-front">lifeops-front</a></sub></td>
    <td valign="top">一句话变成能执行的生活计划：查天气、找地点、算路线和预算，再做风险检查。<br><sub>An agent workflow with tool routing, candidate scoring, risk checks, reflection, and a full trace of every run.</sub></td>
  </tr>
  <tr>
    <td valign="top"><b><a href="https://github.com/kue04/commerce-lens">commerce-lens</a></b><br><sub>TypeScript, Fastify, PostgreSQL</sub></td>
    <td valign="top">问"昨天华东支付金额为什么下降？"，给出拆解、证据和报告。<br><sub>An analytics agent on controlled SQL, with metric definitions, evidence chains, and 120 offline eval cases.</sub></td>
  </tr>
  <tr>
    <td valign="top"><b><a href="https://github.com/kue04/shibei">拾贝 shibei</a></b><br><sub>Rust, Tauri 2, React, SQLite</sub></td>
    <td valign="top">桌面上的一颗珍珠：看到好东西就丢进去，AI 帮你筛选、整理、每周复盘。<br><sub>A floating-ball collector that keeps only what's worth keeping, with incremental AI sorting and semantic recall.</sub></td>
  </tr>
  <tr>
    <td valign="top"><b><a href="https://github.com/kue04/task-schedule-front">task-schedule-front</a></b><br><sub>Vue 3, Pinia, ECharts</sub></td>
    <td valign="top">任务看板、日历和统计的个人效率平台。<br><sub>Kanban, calendar and analytics for personal planning.</sub></td>
  </tr>
</table>

<br>

### 我的工程习惯 / How I build

- **先有证据，再有回答。** No evidence, no answer.
- **每一步都留 trace。** If you can't trace it, you can't debug it.
- **评测先于感觉。** Evals over vibes.
- **降级要诚实：追问、拒绝或转人工，不硬编。** Degrade honestly: ask, refuse, or hand off. Never bluff.

<br>

```console
$ kue04 --whoami
LLM application engineer. Python / TypeScript / Rust.

$ kue04 sift --from internet --keep useful
scanned   10,482 items
kept           7 items   (signal 0.07%)

$ kue04 now
building 拾贝 v0.4: an AI weekly review of everything I saved
```

<br>

<img src="assets/seabed.svg" width="100%" alt="海床：过去一年的 GitHub 贡献，每颗珍珠是写了代码的一天">

<sub>这页的图都是手写的 SVG。海床由 <a href=".github/workflows/seabed.yml">GitHub Actions</a> 每天读取贡献数据重新生成。<br>Every graphic here is hand-written SVG. The seabed redraws itself daily from my contribution data.</sub>
