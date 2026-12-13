---
title: "圆外切四边形，对边和为什么相等"
date: "2026-12-13"
lastmod: "2026-12-13T21:00:00+08:00"
description: "四边形 ABCD 外切于圆。从同一个顶点引出的两条切线长度相等，四条边就能写成两组和，进而证明 AB+CD=BC+DA。"
tags:
  - "数学"
  - "初中"
  - "奥数"
  - "几何"
  - "圆"
  - "切线"
draft: false
slug: "tangential-quadrilateral"
---

## 题目

四边形 ABCD 外切于圆 O，也就是四条边都与圆相切。

求证：

```text
AB + CD = BC + DA
```

{{< mathviz name="tangential-quadrilateral" >}}

同一种颜色的两条线段，是从同一个顶点引出的两条切线，长度相等。拖动滑块可以改变四边形的形状。

## 切线长相等

设四条边 AB、BC、CD、DA 上的切点分别是 P、Q、R、S。

从圆外一点引圆的两条切线，切线长相等。所以：

```text
AP = AS
BP = BQ
CQ = CR
DR = DS
```

把从四个顶点引出的切线长分别记作：

```text
AP = AS = x
BP = BQ = y
CQ = CR = z
DR = DS = w
```

## 把四条边表示出来

看每条边由哪两段组成：

```text
AB = AP + PB = x + y
BC = BQ + QC = y + z
CD = CR + RD = z + w
DA = DS + SA = w + x
```

于是：

```text
AB + CD = (x + y) + (z + w)
        = x + y + z + w
```

另一边：

```text
BC + DA = (y + z) + (w + x)
        = x + y + z + w
```

两边都等于：

```text
x + y + z + w
```

所以：

```text
AB + CD = BC + DA
```

## 检查

如果四边形是正方形，四条边相等，结论显然成立。

如果四边形不是正方形，只要它外切于圆，四条边仍然可以写成上面四组切线长，等式仍然成立。

## 易错点

- 切线长相等，指的是从同一个顶点引出的两条切线，不是四条边都相等。
- 每条边要分成两个切线段，不能把整条边直接当成一个未知数。
- 字母对应关系要写清楚：AP=AS，BP=BQ，CQ=CR，DR=DS。
- `AB+CD=BC+DA` 是外切四边形的必要条件；反过来，满足这个等式不一定能保证四边形外切于圆。

这个结论叫圆外切四边形的对边和定理。证明的关键只有一句话：从同一点引出的两条切线长相等。
