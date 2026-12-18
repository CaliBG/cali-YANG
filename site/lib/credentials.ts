import type { Lang } from "./language";

type Copy = Record<Lang, string>;

export type Credential = {
  id: string;
  issuer: Copy;
  title: Copy;
  shortTitle?: Copy;
  type: Copy;
  issued: string;
  expires?: string;
  description: Copy;
};

const nvidia = { zh: "NVIDIA", en: "NVIDIA" };
const completion = { zh: "课程结业证书", en: "Certificate of completion" };

export const credentials: Credential[] = [
  {
    id: "feishu-fde",
    shortTitle: { zh: "飞书认证 FDE 工程师", en: "Feishu Certified FDE" },
    issuer: { zh: "飞书生态", en: "Feishu Ecosystem" },
    title: { zh: "FDE - AI 交付工程师", en: "FDE - AI Delivery Engineer" },
    type: { zh: "专业能力认证", en: "Professional certification" },
    issued: "2026-12-18",
    expires: "2027-12-31",
    description: {
      zh: "实操考核包括用飞书多维表格搭建业务场景，并演示如何用妙搭或豆包工作伙伴完成交付。",
      en: "The practical assessment covered building a workflow in Feishu Base and demonstrating a solution with Feishu Miaoda or Doubao Work Partner.",
    },
  },
  {
    id: "claude-101",
    issuer: { zh: "Claude Academy", en: "Claude Academy" },
    title: { zh: "Claude 101", en: "Claude 101" },
    type: { zh: "课程完成徽章", en: "Course completion badge" },
    issued: "2026-12-17",
    description: {
      zh: "练习用清晰的指令引导 Claude，使用 Projects 整理资料、用 Artifacts 展示成果，并通过 Research 开展调研。",
      en: "Practice writing clear instructions for Claude, organizing material in Projects, presenting work with Artifacts and investigating a topic with Research.",
    },
  },
  {
    id: "openai-foundations",
    issuer: { zh: "OpenAI Academy", en: "OpenAI Academy" },
    title: { zh: "AI Foundations", en: "AI Foundations" },
    type: { zh: "数字徽章", en: "Digital badge" },
    issued: "2026-12-16",
    expires: "2027-06-16",
    description: {
      zh: "学习大语言模型的工作原理，练习在提示词里说明任务、背景和预期结果，并评估和改进模型的回答。",
      en: "An introduction to large language models, writing prompts with context and clear goals, and evaluating and improving responses.",
    },
  },
  {
    id: "nvidia-doca",
    shortTitle: { zh: "DOCA 入门", en: "DOCA Intro" },
    issuer: nvidia,
    title: { zh: "Getting Started with NVIDIA DOCA", en: "Getting Started with NVIDIA DOCA" },
    type: completion,
    issued: "2026-12-16",
    description: {
      zh: "了解如何把网络处理任务交给 DPU，学习 DOCA Flow、以太网数据收发和 OVS-DOCA 的基本原理。",
      en: "An introduction to offloading network tasks to a DPU, covering DOCA Flow, Ethernet transmission and reception, and OVS-DOCA.",
    },
  },
  {
    id: "nvidia-support",
    shortTitle: { zh: "企业支持门户", en: "Support Portal" },
    issuer: nvidia,
    title: { zh: "NVIDIA Enterprise Support Portal", en: "NVIDIA Enterprise Support Portal" },
    type: completion,
    issued: "2026-12-16",
    description: {
      zh: "学习在 NVIDIA 企业支持门户中选择服务权益，创建、跟踪和升级技术支持工单，以及申请培训资源。",
      en: "Using the NVIDIA Enterprise Support Portal to select support entitlements, open, track and escalate cases, and request training resources.",
    },
  },
];
