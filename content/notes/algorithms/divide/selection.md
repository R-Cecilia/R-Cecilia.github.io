---
title: 线性时间选择
description: 使用中位数的中位数选择划分基准。
keywords: []
weight: 6
status: learned
draft: false
date: '2026-12-15T21:46:44+08:00'
lastmod: '2026-12-15T21:46:44+08:00'
relations: ["/notes/algorithms/sorting/quick/"]
---
# 线性时间选择

## 1 主要内容

线性时间选择与快速排序一样使用 Partition（划分）操作，但不需要将整个数组排序，就可以找到指定排名的元素。

我们主要学习三个内容：

1. 线性时间选择的问题及基本思想。
2. 随机化选择算法（Randomized Select）。
3. 最坏情况下仍然能够达到 \(O(n)\) 的确定性选择算法。

给定一个包含 \(n\) 个元素的无序序列，以及一个整数 \(k\)，要求找出这个序列中第 \(k\) 小的元素。

```C++
int a[]={8,3,5,1,9,2,7,4};
```

这里需要特别注意：

第 \(k\) 小的元素，并不是数组下标为 k 的元素。

如果使用最简单的方法，我们可以先对整个数组排序。
然后直接返回第 \(k\) 个元素。

但这样需要：
\[
O(n\log n)
\]
时间。

**随机化选择算法（Randomized Select）**

核心思想：借鉴快速排序的 Partition
线性选择的核心决策
Partition 划分数组
Pivot 的最终排名为 r
k = r -> 直接返回 Pivot
k 小于 r -> 递归搜索左侧
k 大于 r -> 递归搜索右侧，调整 k

```C++
RandomizedSelect(a, low, high, k){

    // 只剩一个元素
    if(low==high)
        return a[low];

    // 随机选择基准并进行划分
    q=RandomizedPartition(a,low,high);

    // 基准元素在当前区间中的排名
    r=q-low+1;

    if(k==r)
        return a[q];

    else if(k<r)
        return RandomizedSelect(a,low,q-1,k);

    else
        return RandomizedSelect(a,q+1,high,k-r);
}
```

时间复杂度分析：
考虑最坏情况：
假设每次选择的 Pivot 都是当前数组中的最大值或最小值。

那么每次划分之后：

- 一侧没有元素。
- 另一侧剩下 \(n-1\) 个元素。

因此，最坏情况下，

\[
\boxed{T(n)=O(n^2)}
\]

平均情况：
选择算法每次只递归处理一个子问题，而不是两个子问题。

假设每次划分都比较均匀。

那么：
\[
T(n)=T(n/2)+O(n)
\]
因此：
\[
\boxed{T(n)=O(n)}
\]

## 2 确定性线性时间选择：Median of Medians

现在我们遇到一个新的问题：

随机化选择虽然平均时间复杂度是 \(O(n)\)，但是最坏情况下仍然可能达到 \(O(n^2)\)。

那么有没有一种算法：

无论输入数组是什么样的，都能够保证在最坏情况下使用 \(O(n)\) 时间找到第 k 小的元素？

**五分组中位数法（Median of Medians）**

它的核心思想是：

通过精心选择 Pivot，使得每次划分都不会过于不均匀，从而保证最坏情况下的时间复杂度仍然为 O(n)。

关键点就在于如何选择 Pivot :
对原数组进行分组，然后各组进行简单的排序，最后再寻找各组中位数的中位数。
以这个中位数为 Pivot ，后续内容和之前的一致
