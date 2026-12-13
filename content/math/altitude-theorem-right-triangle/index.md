---
title: "直角三角形斜边上的高，为什么 CD² 等于 AD 乘 BD"
date: "2026-12-13"
lastmod: "2026-12-13T17:30:00+08:00"
description: "Rt△ABC 中，CD 是斜边 AB 上的高。三对相似三角形，能推出 CD²=AD·BD，以及两条直角边的射影定理。"
tags:
  - "数学"
  - "初中"
  - "几何"
  - "相似三角形"
  - "射影定理"
  - "直角三角形"
draft: false
slug: "altitude-theorem-right-triangle"
---

## 题目

在 Rt△ABC 中，∠ACB = 90°，CD 是斜边 AB 上的高，D 在 AB 上。

求证：

```text
CD² = AD · BD
AC² = AD · AB
BC² = BD · AB
```

{{< mathviz name="altitude-theorem" >}}

拖动 C，D 会跟着变。观察 `CD²` 与 `AD·BD` 是否始终相等。

## 先找相似三角形

因为 CD ⊥ AB，所以：

```text
∠ADC = ∠CDB = 90°
```

又因为 ∠ACB = 90°，于是有三对相似三角形：

```text
△ACD ∽ △ABC
△CBD ∽ △ABC
△ACD ∽ △CBD
```

前两对共用直角和公共角，第三对的两个锐角也相等。

## 证明 CD² = AD · BD

看 △ACD 和 △CBD。

它们的直角相等。又因为：

```text
∠A + ∠ACD = 90°
∠BCD + ∠ACD = 90°
```

所以：

```text
∠A = ∠BCD
```

因此：

```text
△ACD ∽ △CBD
```

对应边成比例：

```text
AD / CD = CD / BD
```

交叉相乘：

```text
CD² = AD · BD
```

## 两条直角边的结论

由 △ACD ∽ △ABC：

```text
AC / AB = AD / AC
```

所以：

```text
AC² = AD · AB
```

由 △CBD ∽ △ABC：

```text
BC / AB = BD / BC
```

所以：

```text
BC² = BD · AB
```

这三个结论合起来，就是直角三角形的射影定理。

## 易错点

- 相似三角形的对应顶点要写对：△ACD ∽ △ABC，不是随便换顺序。
- AD、BD 是两条直角边在斜边上的投影，不是任意两段。
- CD² = AD·BD 里的 CD 是斜边上的高，不是直角边。
- 不要把 CD² = AD·BD 和 AC² = AD·AB 混在一起；前者对应两条投影，后者对应一条投影和整条斜边。

这类题的关键是找出三对相似三角形。只要相似关系写对，三个结论都是对应边成比例的自然结果。
