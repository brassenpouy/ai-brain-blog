---
title: "圆外一点作切线和割线，为什么 PA² = PC·PD"
date: "2026-12-13"
lastmod: "2026-12-13T19:30:00+08:00"
description: "从圆外一点 P 作切线 PA 和割线 PCD。用弦切角定理找一对相等的角，得到 △PAC ∽ △PDA。"
tags:
  - "数学"
  - "初中"
  - "奥数"
  - "几何"
  - "圆"
  - "相似三角形"
draft: false
slug: "tangent-secant-theorem"
---

## 题目

从圆外一点 P 作圆的切线 PA，切点为 A；再作一条割线 PCD，交圆于 C、D 两点。

求证：

```text
PA² = PC · PD
```

{{< mathviz name="tangent-secant" >}}

拖动割线的角度，C、D 会跟着变化。无论割线转到哪里，`PA²` 和 `PC·PD` 都相等。

## 先找相等的角

PA 是切线，AC 是弦。根据弦切角定理，切线与弦的夹角，等于这条弦所对的圆周角：

```text
∠PAC = ∠PDA
```

因为 P、C、D 在同一条直线上，∠PDA 也就是 ∠CDA。

再看 P 点：

```text
∠APC = ∠DPA
```

这两个角是同一个角。

## 两个三角形相似

在 △PAC 和 △PDA 中：

```text
∠PAC = ∠PDA
∠APC = ∠DPA
```

两个角分别相等，所以：

```text
△PAC ∽ △PDA（AA）
```

## 对应边成比例

相似三角形的对应边成比例：

```text
PA / PD = PC / PA
```

交叉相乘：

```text
PA² = PC · PD
```

证明完成。

## 检查

如果割线经过圆心，那么 C、D 是直径的两个端点。

设圆的半径是 r，P 到圆心的距离是 d，则：

```text
PC = d - r
PD = d + r
PC · PD = d² - r²
```

而切线长满足：

```text
PA² = d² - r²
```

两边相等。

## 易错点

- 弦切角要找对：∠PAC 对应的是 ∠PDA，不是 ∠PCD。
- P、C、D 共线，所以 ∠PDA 和 ∠CDA 是同一个角。
- 相似式要写成 △PAC ∽ △PDA，对应关系不能乱。
- 这个结论叫切割线定理；如果从 P 引两条割线，对应的是割线定理，形式不同。

切割线定理的关键，是把切线、弦和割线放进两个相似三角形里。找到弦切角，后面的比例关系就自然出来了。
