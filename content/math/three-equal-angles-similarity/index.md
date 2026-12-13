---
title: "一线三等角：△ABD 为什么相似于 △DCE"
date: "2026-12-13"
lastmod: "2026-12-13T16:15:00+08:00"
description: "等腰三角形 ABC 中，D 在 BC 上，E 在 AC 上，∠ADE = ∠B。用外角证明 △ABD ∽ △DCE。"
tags:
  - "数学"
  - "初中"
  - "几何"
  - "相似三角形"
  - "一线三等角"
draft: false
slug: "three-equal-angles-similarity"
---

## 题目

在 △ABC 中，AB = AC，D 在 BC 上，E 在 AC 上，且 ∠ADE = ∠B。

求证：

```text
△ABD ∽ △DCE
```

{{< mathviz name="three-equal-angles" >}}

拖动 D，E 会跟着移动，三个角始终相等。先看哪两个三角形相似，再想为什么。

## 先找三个相等的角

因为 AB = AC，所以：

```text
∠B = ∠C
```

又已知 ∠ADE = ∠B，于是：

```text
∠B = ∠ADE = ∠C
```

这三个角分别落在 B、D、C 三点上，所以这类题常叫“一线三等角”。

## 用外角找第二个条件

看 △ABD。∠ADC 是它在 D 处的外角，所以：

```text
∠ADC = ∠B + ∠BAD
```

另一方面，DE 在 ∠ADC 内部：

```text
∠ADC = ∠ADE + ∠EDC
```

把 ∠ADE = ∠B 代进去：

```text
∠ADC = ∠B + ∠EDC
```

两条式子右边相等，所以：

```text
∠BAD = ∠EDC
```

也就是：

```text
∠BAD = ∠CDE
```

## 两个角相等，三角形相似

在 △ABD 和 △DCE 中：

```text
∠B = ∠C
∠BAD = ∠CDE
```

两个角分别相等，所以：

```text
△ABD ∽ △DCE（AA）
```

对应关系是：

```text
A ↔ D
B ↔ C
D ↔ E
```

写相似式时，字母要按对应顶点排好，不能随手写成 △ABD ∽ △ECD。

## 易错点

- 把 ∠ADE 和 ∠ADB 搞混。题目给的是 ∠ADE，不是 ∠ADB。
- 外角选错。要用 △ABD 在 D 处的外角 ∠ADC。
- 忘记先由 AB = AC 得到 ∠B = ∠C。
- 相似式的顶点顺序写错。对应关系是 A↔D、B↔C、D↔E。

这类题的关键是：先用等腰三角形得到两个底角相等，再用外角把第三个条件转出来。看到“一线三等角”，就去找那条直线上的三个角。
