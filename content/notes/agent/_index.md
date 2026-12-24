---
title: Agent
weight: 1
summary_short: 智能体与大语言模型
notebook_icon: /images/notebooks/firefly-agent.svg
description: 从语言模型到工具调用、记忆检索与任务控制，理解 Agent 如何完成多步任务。
---

Agent（智能体）能围绕一个目标，调用工具、观察结果，再决定下一步做什么。例如，修复程序错误时，它需要读懂报错、找到相关代码、修改文件，再运行测试来验证结果。任务一长，如何保留关键信息、识别错误并及时停止，就成了影响任务成败的关键。

我从 2026 年 8 月开始整理这组笔记，记录了从 N-gram 到 Transformer 的语言模型发展、缩放法则与模型幻觉，以及提示工程和上下文工程。关于智能体的实现，重点整理了 ReAct、规划与反思、记忆与检索增强生成（RAG），以及如何用 Harness 管理任务执行。
