---
draft: false
title: "SwimCoach AI：多模态感知、实时指导与 AI 辅助数字孪生"
subtext: "与 Aaron Zheng 一起开展的家庭项目"
summary: "与 Aaron Zheng 一起探索多模态感知、实时游泳指导和 AI 辅助数字孪生的家庭项目。"
date: 2026-12-30T00:00:00-10:00
url: /zh/projects/swimcoach-ai/
swimcoach_language: zh
build:
  list: never
  render: always
authors:
  - aaron-zheng
  - yao-zheng
project_type: "Family"
image:
  filename: featured.jpg
  filename_top: featured.jpg
  source_page: projects/swimcoach-ai
  focal_point: Center
  alt: "卡通风格的概念插画：泳者在泳镜、手腕和脚踝处佩戴传感器，数据连接至充满科技感的游泳指导界面。"
tags:
  - family-project
  - active project
  - swimming
  - wearable sensors
  - artificial intelligence
---

# 项目概览

SwimCoach AI 是由 **郑尧（Yao Zheng）与 Aaron Zheng** 一起开展的家庭项目。我们希望通过可穿戴传感器、生理信号采集和 AI，帮助 Aaron 理解并改进自己的游泳技术，把水中的主观感受与划手、打腿、换气和用力的可测量规律联系起来。

这个项目将具体的游泳练习目标，与共同学习传感器、电子技术、信号处理和 AI 结合起来。Aaron 的实际游泳体验将帮助我们判断应该开发什么，以及哪些反馈真正有用。

我们的长期方向是把**多模态感知**、**实时指导**与 **AI 辅助数字孪生**结合起来，让虚拟泳者能够反映同步采集的运动和生理数据。下面的“自由泳节奏实验室”是探索动作配合的初步模拟器；与实测游泳数据和实时指导的连接仍在开发计划之中。

# 体验自由泳节奏实验室

- **调整节奏**。改变划频和换气方式，试试双臂各划一次时打腿 2 次、4 次或 6 次。
- **观察配合**。慢放双手入水动作，对照波形查看左右臂推进的间隙与重叠。
- **比较效果**。保存不同组合，比较模拟泳速、25 米用时、速度波动和克服水阻所需的功率。

**模型局限**。手部路径只影响动画。模型尚未校准，不能用于预测个人成绩或提供个性化训练建议。详见应用中的**模型说明**。

{{< swim-lab lang="zh" >}}

# 项目目标

我们关注的核心问题是：**同步采集的运动和生理数据，能否帮助 Aaron 更稳定、更有效地调整游泳技术？**

第一阶段聚焦自由泳：协调划手、打腿与换气，建立稳定的节奏，并比较多次练习的结果。我们希望每次从观察中提炼出一个明确的调整点，再通过练习检验它是否有帮助。

# 计划中的感知方案

| 信息 | 计划采集方式 | 用途 |
| --- | --- | --- |
| 头部运动与入水状态 | 泳镜附近的运动和压力传感器 | 分析头部转动及换气时序 |
| 划手 | 手腕上的运动传感器 | 测量划手节奏及其稳定性 |
| 打腿 | 脚踝上的运动传感器 | 分析打腿时机及其与划手的配合 |
| 生理信号 | 在游泳中能够可靠获取的心率数据 | 为技术和用力分析提供生理背景 |
| 视频参考 | 可选的、与传感器数据同步的游泳视频 | 帮助解释运动规律并复查技术动作 |

换气事件将根据运动和入水状态推断，并在有视频时进行核对。传感器的位置、佩戴舒适度和信号质量，都是原型开发需要解决的问题。

# 从数据到练习

1. **采集与同步。** 在同一时间轴上记录运动数据和可获得的生理信号。
2. **复盘训练。** 通过信号分析和 AI 辅助总结，识别划手、打腿与换气的配合规律。
3. **选择一个调整点。** 将观察结果转化为 Aaron 可以在水中尝试的具体技术提示。
4. **比较与改进。** 重复相近的训练组，比较动作配合、稳定性和用力的变化。

我们首先希望提供有用的训练后反馈。等感知和解释足够可靠后，再探索游泳过程中简单的视觉或振动提示。

# 相关论文

SwimCoachAI 更广泛的感知与指导方案见以下论文：

**[SwimCoachAI: A Multimodal Wearable System for Swimming Rhythm Sensing and Coaching]({{< relref "publication/xue-swimcoachai-multimodal-wearable-swimming-2026/index.md" >}})**

Xiaochan Xue、Haofan Cai、Yanjun Pan、Shuqiong Wu 和 Yao Zheng。已在 *2026 IEEE Annual Congress on Artificial Intelligence of Things（AIoT）* 作报告，DOI 待正式发布。

论文介绍了三点式可穿戴设备设计和初步可行性研究，为这个家庭项目计划中的感知与反馈提供基础。

# 获奖记录

**最佳 K–12 海报奖（Best K–12 Poster Award）——IEEE HealthCom 2026 青年研究者研讨会（YRS）**

Aaron H. Zheng 凭海报 *SwimCoachAI: A Three-Point Wearable Framework for Swimming Rhythm Coordination* 获得该奖。证书日期为 **2026 年 10 月 21 日**，颁奖地点为**美国纽约**。

# 当前进展

上方的自由泳节奏实验室已经公开，可以直接在浏览器中体验。可穿戴设备方面的工作继续围绕舒适佩戴、传感器数据同步采集和清晰的训练总结展开。下一步将通过计时游泳试验、同步运动数据和视频，对虚拟模型进行校准与验证。个性化反馈是否有效，以及 Aaron 的游泳是否有所改善，都需要在后续练习中检验。
