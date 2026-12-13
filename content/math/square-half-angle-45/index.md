---
title: "正方形里的 45°：EF 为什么等于 BE 加 DF"
date: "2026-12-13"
lastmod: "2026-12-13T15:30:00+08:00"
description: "正方形中，E、F 分别在 BC、CD 上，∠EAF = 45°。把 △ABE 旋转 90°，BE 和 DF 就能拼成 EF。"
tags:
  - "数学"
  - "初中"
  - "几何"
  - "正方形"
  - "旋转"
  - "全等"
draft: false
slug: "square-half-angle-45"
---

## 题目

正方形 ABCD 中，E 在 BC 上，F 在 CD 上，且 ∠EAF = 45°。求证：

```text
EF = BE + DF
```

{{< mathviz name="square-half-angle" >}}

拖动 E，F 会跟着动，∠EAF 始终是 45°。先看三条线段的长度，再勾选“显示旋转后的 △ADG”。

## 为什么不能直接算

设正方形边长为 10，BE = x，DF = y。由 ∠BAE + ∠DAF = 45°，可以用正切把 x、y 联系起来，但会绕进根式和三角函数；初中阶段不必这么算。

这题的关键是那个 45°：它正好是 90° 的一半。把 △ABE 旋转 90°，就能把 BE 搬到 DF 旁边。

## 旋转 90°

以 A 为中心，把 △ABE 旋转 90°，使 B 落到 D，E 落到 G。

因为 ABCD 是正方形，AB = AD，∠BAD = 90°，所以旋转后 G 在 CD 的延长线上，且：

```text
DG = BE
AG = AE
```

## 证明 EF = GF

旋转保持角度不变，所以：

```text
∠DAG = ∠BAE
```

又因为：

```text
∠BAE + ∠DAF = ∠BAD - ∠EAF = 90° - 45° = 45°
```

所以：

```text
∠GAF = ∠DAG + ∠DAF = 45°
```

于是 ∠GAF = ∠EAF。再加上 AG = AE，AF 是公共边，得到：

```text
△AEF ≌ △AGF（SAS）
```

所以 EF = GF。

而 G、D、F 在同一条直线上，D 在 G 和 F 之间：

```text
GF = GD + DF = BE + DF
```

因此：

```text
EF = BE + DF
```

## 检查

取边长 6，BE = 3。此时 DF = 2，E、F 的位置正好让 ∠EAF = 45°。

```text
EF = √(3² + 4²) = 5
BE + DF = 3 + 2 = 5
```

## 易错点

- 旋转后 B 应该落到 D，不是 C；E 落到 CD 的延长线上。
- 要说明 G、D、F 共线，否则 GF = GD + DF 不成立。
- 全等的条件是 AG = AE、∠GAF = ∠EAF、AF 公共，别把对应边写错。
- 旋转是为了把 BE 和 DF 拼到同一条直线上，不是额外构造一个无关的点。

这类题的关键不是记结论，而是看到 45° 就想到：它是 90° 的一半，旋转能把分散的线段拼起来。
