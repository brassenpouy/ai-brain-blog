---
title: "三个立方和减三倍乘积，怎么分解"
date: "2026-12-13"
lastmod: "2026-12-13T20:00:00+08:00"
description: "a³+b³+c³-3abc 可以分解成 (a+b+c)(a²+b²+c²-ab-bc-ca)。展开右边，三项会刚好抵消。"
tags:
  - "数学"
  - "初中"
  - "奥数"
  - "代数"
  - "因式分解"
  - "恒等式"
draft: false
slug: "sum-cubes-identity"
---

## 题目

因式分解：

```text
a³ + b³ + c³ - 3abc
```

{{< mathviz name="sum-cubes-identity" >}}

拖动 a、b、c，两个值始终相等。这个等式对所有实数都成立。

## 结论

```text
a³ + b³ + c³ - 3abc
= (a + b + c)(a² + b² + c² - ab - bc - ca)
```

## 展开验证

把右边展开：

```text
(a + b + c)(a² + b² + c² - ab - bc - ca)
```

先乘 a：

```text
a³ + ab² + ac² - a²b - abc - a²c
```

再乘 b：

```text
a²b + b³ + bc² - ab² - b²c - abc
```

再乘 c：

```text
a²c + b²c + c³ - abc - bc² - ac²
```

三部分相加，很多项成对抵消：

```text
ab² - ab² = 0
ac² - ac² = 0
a²b - a²b = 0
bc² - bc² = 0
b²c - b²c = 0
a²c - a²c = 0
```

最后剩下：

```text
a³ + b³ + c³ - 3abc
```

所以分解式成立。

## 一个常用特例

如果：

```text
a + b + c = 0
```

那么：

```text
a³ + b³ + c³ - 3abc = 0
```

也就是：

```text
a³ + b³ + c³ = 3abc
```

例如 x + y + z = 0 时：

```text
x³ + y³ + z³ = 3xyz
```

## 另一种看法

把 a + b 看成一个整体，也可以写成：

```text
a³ + b³ = (a + b)³ - 3ab(a + b)
```

再和 c³ - 3abc 合并，提公因式，同样能得到上面的分解。

## 易错点

- 第二项是 `-3abc`，不是 `+3abc`。
- 分解式里的二次因式是 `a²+b²+c²-ab-bc-ca`，三个交叉项都是减号。
- 展开时要注意每一项都要乘到，不能漏掉 `-abc`。
- 特例 `a+b+c=0` 只是原式等于 0 的一种情况，不是分解式本身。

这个恒等式的关键，是把三次式看成一个整体，展开后让六个交叉项两两抵消，最后只剩下三个立方和。
