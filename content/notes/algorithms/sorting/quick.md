---
title: 快速排序
description: 快速排序是一种高效的排序方法，也是“分治”的一种体现。
keywords: []
weight: 6
status: learned
draft: false
date: '2026-12-15T19:45:59+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/sort/05_quick-sort/"]
---
# 快速排序（Quick Sort） {#快速排序quick-sort}

快速排序是一种高效的排序方法，也是“分治”的一种体现。

## 主要内容

基本思想：快速排序主要包含三个步骤：

1. 选择枢轴（Pivot）：从待排序区间中选择一个元素作为基准。
2. 划分（Partition）：将其他元素按照与枢轴的大小关系划分到左右两侧，使枢轴到达最终位置。
3. 递归（Recursion）：分别对枢轴左侧和右侧的子序列重复上述过程。

一次 Partition 操作完成后，枢轴元素的位置就已经确定，不需要再参与后续递归。

快排核心：Partition
双指针与枢轴

```C++
int Partition(vector<int>& arr,int low,int high){

    //保存枢轴元素
    int pivot = arr[low];

    while(low < high){

        //从右向左，寻找小于枢轴的元素
        while(low < high && arr[high] >= pivot){
            high--;
        }

        //将找到的元素填入左侧空位
        arr[low] = arr[high];

        //从左向右寻找大于枢轴的元素
        while(low < high && arr[low] <= pivot){
            low++;
        }

        //将找到的元素放入右侧空位
        arr[high]=arr[low];
    }

    //将枢轴放入最终位置
    arr[low]=pivot;

    return low;
}

void Qsort(vector<int>& arr , int low,int high){
    //递归结束条件
    if(low < high){
        //完成一次划分，获得枢轴的最终位置
        int pivotloc = Partition(arr,low,high);

        //递归处理枢轴左子树
        Qsort(arr,low,pivotloc-1);

        //递归处理右子树
        Qsort(arr,pivotloc+1,high);
    }
}

void QuickSort(vector<int>& arr){
    if(arr.size() > 1)
        Qsort(arr,0,arr.size()-1);
}
```

快速排序不是每次都让数组整体变得更加有序，而是每次确定一个枢轴的位置，再通过递归逐渐完成整个排序。

复杂度分析：
快速排序的效率主要取决于一个因素：
每次 Partition 后，左右两个子序列的长度是否均衡。
这直接决定递归树的深度。

如果每次划分后，左右两个子序列比较均匀，则能获得较好的时间复杂度：
\[
T(n)=O(n\log n)
\]
反之，如果每次划分都极不均衡，递归树退化，有最坏的时间复杂度:
\[
T(n)=O(n^2)
\]

最好时间复杂度 \(O(n\log n)\)
平均时间复杂度 \(O(n\log n)\)
最坏时间复杂度 \(O(n^2)\)
平均递归栈空间 \(O(\log n)\)
最坏递归栈空间 \(O(n)\)

稳定排序分析：快速排序是不稳定排序，Partition 过程中可能让相同关键字的元素发生相对位置变化。

## 拓展-快速排序的优化

三数取中法（Median of Three）。

具体来说：

1. 取当前待排序区间的第一个元素。
2. 取最后一个元素。
3. 取中间位置的元素。
4. 比较这三个元素，选择大小居中的元素作为枢轴。

## 用栈实现非递归快速排序

递归调用需要记住哪些信息？一次划分结束后，枢轴已经就位，只需要记住还没排好序的区间左右端点。用栈保存这些区间，就能把递归改成循环。

```C++
void QuickSortIterative(vector<int>& a){
    if(a.size()<2) return;
    stack<pair<int,int>> s;
    s.push({0,int(a.size())-1});
    while(!s.empty()){
        auto [l,r]=s.top();
        s.pop();
        int p=Partition(a,l,r);
        pair<int,int> left={l,p-1},right={p+1,r};
        if(p-l<r-p) swap(left,right);
        // 交换后 left 表示较大的区间，较小的后入栈
        if(left.first<left.second) s.push(left);
        if(right.first<right.second) s.push(right);
    }
}
```

例如 `4 1 5 2 3`，第一次以 4 为枢轴，右端的 3 填到最左边，左边的 5 填到最右边，再把 2 填到中间。两指针相遇时放回 4。

| 弹出区间（下标从 0 开始） | 枢轴 | 划分结果 | 栈中待处理区间 |
| --- | --- | --- | --- |
| [0,4] | 4 | 3 1 2 **4** 5 | [0,2] |
| [0,2] | 3 | 2 1 **3** 4 5 | [0,1] |
| [0,1] | 2 | 1 **2** 3 4 5 | 空 |

为什么较大的区间先压栈？较小的一边先处理，每多搁置一个大区间，当前要处理的规模就至少减半。因此待处理栈最多用 \(O(\log n)\) 空间。若每趟都有一边为空，只压另一边，栈也不会一直增长。但比较次数仍可能达到 \(n(n-1)/2\)，最坏时间还是 \(O(n^2)\)。
