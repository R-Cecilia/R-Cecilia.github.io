---
title: 用主定理求解递推方程
description: 比较递归子问题和每层额外工作的增长速度。
keywords: []
weight: 7
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/basics/complexity/"]
---
# 用主定理求解递推方程

## 1 主定理

对于
\[
T(n)=aT(n/b)+f(n)
\]
假设 \(a\ge1,b>1\) 为常数，\(T(1)=\Theta(1)\)，\(f(n)\) 渐近非负。令 \(p=\log_b a\)。为什么要和 \(n^p\) 比较？

递归树的第 i 层有 \(a^i\) 个问题，每个问题规模为 \(n/b^i\)。到第 \(\log_b n\) 层，叶子数为 \(a^{\log_b n}=n^p\)。

### 1.1 叶子层的工作量占主要部分

若存在 \(\varepsilon>0\)，使 \(f(n)=O(n^{p-\varepsilon})\)，则
\[
T(n)=\Theta(n^p)
\]
例如 \(T(n)=9T(n/3)+n\)，此时 p 为 2，得到 \(\Theta(n^2)\)。大整数乘法的 \(3T(n/2)+\Theta(n)\) 也属于这种情况。

### 1.2 各层的工作量同阶

若 \(f(n)=\Theta(n^p)\)，则每层工作量同阶，共有对数级的层数：
\[
T(n)=\Theta(n^p\log n)
\]
归并排序 \(2T(n/2)+\Theta(n)\) 得到 \(\Theta(n\log n)\)，二分查找 \(T(n/2)+\Theta(1)\) 得到 \(\Theta(\log n)\)。

### 1.3 根这一层的工作量占主要部分

若存在 \(\varepsilon>0\)，使 \(f(n)=\Omega(n^{p+\varepsilon})\)，还要验证正则条件。即对充分大的 n，存在常数 \(0<c<1\)，满足
\[
a f(n/b)\le c f(n)
\]
此时 \(T(n)=\Theta(f(n))\)。例如 \(2T(n/2)+n^2\)，下一层的额外工作量是本层的一半，所以结果是 \(\Theta(n^2)\)。

## 2 什么时候不能直接套用？

\[
T(n)=2T(n/2)+n\log_2 n
\]

此时 \(p=1\)，虽然 \(n\log n\) 比 n 大，却没有大出一个正的多项式因子。父子两层工作量之比也趋近 1，不能用第三种情况。

令 \(h=\log_2 n\)，第 i 层的额外开销是 \(n(h-i)\)，相加得到
\[
n(h+h-1+\cdots+1)+\Theta(n)=\Theta(n\log^2 n)
\]
这也符合扩展的第二种情况。若 \(f(n)=\Theta(n^p\log^k n)\)，\(k\ge0\)，则结果为 \(\Theta(n^p\log^{k+1}n)\)。像快速排序最坏情况下的 \(T(n-1)\) 则不满足等比例缩小的前提。
