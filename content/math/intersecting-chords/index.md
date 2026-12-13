---
title: "圆里两条弦相交，为什么 PA·PB = PC·PD"
date: "2026-12-13"
lastmod: "2026-12-13T19:15:00+08:00"
description: "圆中弦 AB、CD 交于 P。找两对相等的圆周角，得到 △PAC ∽ △PDB，再把对应边相乘。"
tags:
  - "数学"
  - "初中"
  - "奥数"
  - "几何"
  - "圆"
  - "相似三角形"
draft: false
slug: "intersecting-chords"
---

## 题目

圆 O 中，两条弦 AB、CD 相交于 P。

求证：

```text
PA · PB = PC · PD
```

{{< mathviz name="intersecting-chords" >}}

拖动旋转角，弦 CD 会转动，交点 P 也跟着移动。无论怎么转，两个乘积始终相等。

## 先找相等的角

连接 AC、DB。

∠PAC 和 ∠PDB 都是圆周角，它们对着同一段弧 BC：

```text
∠PAC = ∠PDB
```

再看交点 P：

```text
∠APC = ∠DPB
```

这两个角是对顶角。

## 两个三角形相似

在 △PAC 和 △PDB 中：

```text
∠PAC = ∠PDB
∠APC = ∠DPB
```

两个角分别相等，所以：

```text
△PAC ∽ △PDB（AA）
```

## 对应边成比例

相似三角形的对应边成比例：

```text
PA / PD = PC / PB
```

交叉相乘：

```text
PA · PB = PC · PD
```

证明完成。

## 检查

如果 AB 和 CD 都是直径，交点是圆心 O，那么：

```text
PA = PB = PC = PD = r
```

两边都等于 r²，等式成立。

如果两条弦不一样长，只要交点还在圆内，乘积仍然相等。

## 易错点

- 找角时要注意是哪一段弧：∠PAC 和 ∠PDB 都对弧 BC。
- 对顶角是 ∠APC 和 ∠DPB，不要和另外两个角弄混。
- 相似式要写对对应关系：△PAC ∽ △PDB，不是 △PAC ∽ △PBD。
- 乘积相等的条件是两条弦相交；如果交点在圆外，对应的是割线定理，形式不同。

这个结论叫相交弦定理。它的核心不是算长度，而是用两对相等的角，把四条线段放进两个相似三角形里。
