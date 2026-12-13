---
title: "矩形折叠：B 落在 CD 上，BE 有多长"
date: "2026-12-13"
lastmod: "2026-12-13T18:15:00+08:00"
description: "矩形 ABCD 中，AB=10，AD=6，沿 AE 折叠使 B 落在 CD 上的 F 处。折叠保持长度不变，再用两次勾股定理。"
tags:
  - "数学"
  - "初中"
  - "几何"
  - "折叠"
  - "勾股定理"
  - "矩形"
draft: false
slug: "rectangle-folding"
---

## 题目

矩形 ABCD 中，AB = 10，AD = 6。E 在 BC 上，沿 AE 折叠矩形，使 B 落在 CD 上的 F 处。

求 BE 和 DF。

{{< mathviz name="rectangle-folding" >}}

拖动 BE，观察 B 折叠后的对应点 F。找到 F 正好落在 CD 上的位置，再读一读此时的 DF 和 CF。

## 折叠保持长度

折叠是轴对称变换，对应线段长度不变：

```text
AF = AB = 10
EF = BE
```

设：

```text
BE = x
```

那么：

```text
EF = x
EC = 6 - x
```

## 先求 DF

F 在 CD 上，AD = 6，AF = 10。

三角形 ADF 是直角三角形，直角在 D：

```text
AD² + DF² = AF²
6² + DF² = 10²
36 + DF² = 100
DF² = 64
DF = 8
```

所以：

```text
DF = 8
CF = CD - DF = 10 - 8 = 2
```

## 再求 BE

现在看三角形 ECF。C 是矩形的右下角，所以 EC ⊥ CF，三角形 ECF 是直角三角形。

已知：

```text
EC = 6 - x
CF = 2
EF = x
```

由勾股定理：

```text
EF² = EC² + CF²
x² = (6 - x)² + 2²
```

展开：

```text
x² = 36 - 12x + x² + 4
0 = 40 - 12x
12x = 40
x = 10/3
```

所以：

```text
BE = 10/3
```

## 检查

DF + CF = 8 + 2 = 10，正好等于 CD。

BE = 10/3，EC = 6 - 10/3 = 8/3；在直角三角形 ECF 中：

```text
(10/3)² = (8/3)² + 2²
100/9 = 64/9 + 36/9
100/9 = 100/9
```

结果一致。

## 易错点

- 折叠后对应线段相等：AF = AB，EF = BE，不要漏掉。
- F 在 CD 上，所以 AD ⊥ DF，三角形 ADF 才是直角三角形。
- 求 BE 时要用 EC = 6 - x，不是 10 - x；x 是 BC 上的长度。
- 第二个勾股定理在三角形 ECF 中使用，直角在 C，不是 E。

折叠题的关键是把“折过去”翻译成“长度不变”，再把新位置放回直角三角形里。
