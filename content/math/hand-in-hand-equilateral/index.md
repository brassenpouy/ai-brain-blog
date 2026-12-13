---
title: "两个等边三角形手拉手，BD 为什么等于 CE"
date: "2026-12-13"
lastmod: "2026-12-13T16:00:00+08:00"
description: "△ABC 和 △ADE 都是等边三角形，共顶点 A。把 △ABD 绕 A 旋转 60°，BD 就转到了 CE。"
tags:
  - "数学"
  - "初中"
  - "几何"
  - "等边三角形"
  - "旋转"
  - "全等"
draft: false
slug: "hand-in-hand-equilateral"
---

## 题目

△ABC 和 △ADE 都是等边三角形，A 是公共顶点。连接 BD、CE。

求证：

```text
BD = CE
```

并且 BD 与 CE 的夹角是 60°。

{{< mathviz name="hand-in-hand-equilateral" >}}

拖动旋转角，第二个等边三角形会绕着 A 转。观察 BD 和 CE 的长度，始终相等。

## 先找旋转

因为 △ABC 是等边三角形：

```text
AB = AC
∠BAC = 60°
```

因为 △ADE 也是等边三角形：

```text
AD = AE
∠DAE = 60°
```

把 △ABD 绕 A 旋转 60°，让 B 落到 C。

同时，AD 也旋转 60° 落到 AE，所以 D 落到 E。于是整个 △ABD 转到 △ACE，BD 转到 CE。

## 为什么长度和夹角都对

旋转不改变长度，所以：

```text
BD = CE
```

旋转角是 60°，一条线段转了 60°，所以 BD 和 CE 的夹角也是 60°。

也可以写成全等：

```text
AB = AC
AD = AE
∠BAD = ∠CAE
```

所以：

```text
△ABD ≌ △ACE（SAS）
```

因此 BD = CE；夹角由旋转角决定，是 60°。

## 易错点

- 旋转方向要对：B 转到 C，D 转到 E，对应关系不能乱。
- 不要只说“两个三角形全等”就结束，题目还问 BD 与 CE 的夹角。
- 夹角取锐角 60°，不是 120°；两条直线相交有两个角，题目通常指较小的那个。
- 两个等边三角形必须“同向”摆放，旋转 60° 才能把 B 送到 C、D 送到 E。

这类题常叫“手拉手模型”。看到两个共顶点的等边三角形，先找那一次 60° 旋转，BD 和 CE 的关系就出来了。
