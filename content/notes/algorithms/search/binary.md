---
title: 二分查找
description: 用中间元素缩小有序数组的查找区间。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-15T21:46:44+08:00'
lastmod: '2026-12-15T21:46:44+08:00'
relations: ["/notes/algorithms/divide/principles/"]
---
# 二分查找

二分搜索是分治法最典型、最容易理解的应用之一。它的核心思想非常简单：
每次比较都排除一半不可能包含目标元素的数据，从而不断缩小搜索范围。
核心思路：每次检查中间元素
假设当前搜索范围是：
\[
[low,high]
\]

我们取中间位置：
\[
mid=\frac{low+high}{2}
\]

比较目标元素 \(x\) 与 \(a[mid]\)：

- 如果 \(x=a[mid]\)，说明找到了，返回 mid。
- 如果 \(x<a[mid]\)，说明目标元素只能在左半部分。
- 如果 \(x>a[mid]\)，说明目标元素只能在右半部分。
  于是，我们每次都可以排除一半的搜索范围。

```C++
template<class Type>
int BinarySearch(Type a[], const Type& x, int low, int high){

    while(low<=high){

        int mid=(low+high)/2;

        if(x==a[mid])
            return mid;

        if(x<a[mid])
            high=mid-1;
        else
            low=mid+1;
    }

    return -1;
}
```

时间复杂度分析：\(O(\log n)\)

一些小问题：

1. 二分搜索的前提是数组已经按照升序或者降序排列
2. 对于含有重复元素，只能保证找到重复元素，但不能保证是第几个重复元素
