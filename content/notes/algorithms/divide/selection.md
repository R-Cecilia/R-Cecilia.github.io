---
title: 线性时间选择
description: 使用中位数的中位数选择划分基准。
keywords: []
weight: 6
status: learned
draft: false
date: '2026-12-15T21:46:44+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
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

## 3 为什么五个一组能保证线性时间？

每组内部排序只需要常数时间，再递归选择约 \(n/5\) 个中位数的中位数 x。至少一半的组中位数不小于 x，这些完整组中各有至少 3 个元素不小于 x。另一边同理。扣除不足 5 个的尾组和基准所在组，两侧各能排除至少 \(3n/10-O(1)\) 个元素。

遇到重复值时按小于、等于、大于 x 分三段。若 k 落在等于段就直接返回，否则只递归一边。因此
\[
T(n)\le T(\lceil n/5\rceil)+T(7n/10+O(1))+O(n)
\]
两个子问题的规模之和约为 \(9n/10\)，逐层开销按几何级数下降，总时间为 \(O(n)\)。如果用它选出精确中位数作为快排枢轴，最坏也能达到 \(O(n\log n)\)，但选枢轴的常数开销会变大。

随机选择的平均分析还可以更严谨一些。互异元素中均匀随机选枢轴，落在中间一半排名的概率约为一半，平均约两次就能把剩余规模降到原来的四分之三以内。因此期望工作量可用 \(n+3n/4+(3/4)^2n+\cdots\) 的常数倍估计。

## 4 怎样把每组的中位数集中起来？

每组排好序后，把中间元素和当前区间前面的一个位置交换。第一组放到 l，第二组放到 l+1。这样所有组的中位数恰好占据一段连续区间，不需要另外开数组。

下面区间为左闭右开，k 从 1 开始，要求 \(1\le k\le r-l\)。沿用课件的 75 作为小规模分界，小区间直接排序。分界值只影响常数和推导时对尾组的处理。

```C++
int Select(vector<int>& a,int l,int r,int k){
    if(r-l<=75){
        sort(a.begin()+l,a.begin()+r);
        return a[l+k-1];
    }
    int m=0;
    for(int i=l;i<r;i+=5){
        int end=min(i+5,r);
        sort(a.begin()+i,a.begin()+end);
        swap(a[l+m],a[i+(end-i)/2]);
        ++m;
    }
    int pivot=Select(a,l,l+m,(m+1)/2);
    int lt=l,i=l,gt=r;
    while(i<gt){
        if(a[i]<pivot) swap(a[i++],a[lt++]);
        else if(a[i]>pivot) swap(a[i],a[--gt]);
        else ++i;
    }
    if(k<=lt-l) return Select(a,l,lt,k);
    if(k<=gt-l) return pivot;
    return Select(a,gt,r,k-(gt-l));
}
```

划分后小于 pivot 的元素有 `lt-l` 个，等于 pivot 的有 `gt-lt` 个。去右边时两段都要扣掉。交换到右边时 i 不增加，因为刚换回来的值还没有分类。算法会改变原数组的排列。
