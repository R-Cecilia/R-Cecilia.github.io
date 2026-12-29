---
title: 堆排序
description: 堆排序是选择排序的一种改进。它将选择排序的思想与完全二叉树的数据结构结合起来，利用堆快速找到当前最大或最小的元素，从而提高排序效率。
keywords: []
weight: 8
status: learned
draft: false
date: '2026-12-15T19:46:14+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/sort/07_heap-sort/"]
---
# 堆排序（Heap Sort） {#堆排序heap-sort}

堆排序是选择排序的一种改进。它将选择排序的思想与完全二叉树的数据结构结合起来，利用堆快速找到当前最大或最小的元素，从而提高排序效率。

## 堆(Heap)

大顶堆 (max heap)
每个父节点的值都大于或等于其左右孩子节点的值。

小顶堆 (min heap)
每个父节点的值都小于或等于其左右孩子节点的值。

堆的两个重要性质:

1. 堆是一棵完全二叉树
2. 堆只要求父子节点满足大小关系（这一点和二叉搜索树有区别）

数组与二叉树的对应关系
假设当前节点下标为 i：
节点 下标
父节点 (i-1)/2
左孩子 2*i+1
右孩子 2*i+2

例如

```text
数组：
49 25 21 16 08 12 09
```

对应关系：

- arr[0] = 49，它的孩子是 arr[1] 和 arr[2]。
- arr[1] = 25，它的孩子是 arr[3] 和 arr[4]。
- arr[2] = 21，它的孩子是 arr[5] 和 arr[6]。

## 堆排序

堆排序的基本思想
建立初始大顶堆 -> 交换与重新调整 -> 得到从小到大的有序数组

为什么选择大顶堆？

因为我们希望从小到大排序，而大顶堆的堆顶始终是当前最大元素。

每次把最大元素放到数组末尾，就能逐渐形成一个有序后缀。

这里其实仍然体现了选择排序的思想：

- 简单选择排序：每次遍历未排序区间，寻找最大元素。
- 堆排序：通过大顶堆直接获取最大元素。
  两者最大的区别在于寻找最大元素的效率。

## 建堆与核心算法

核心算法 HeapAdjust（向下调整）
它的基本前提是：

以 s 为根节点的二叉树中，左右子树已经满足大顶堆性质，只有根节点可能不满足堆的性质。

我们需要通过调整根节点，使整棵子树重新满足大顶堆性质。

```C++

void HeapAdjust(vector<int>& arr, int root, int heapSize) {

    // 暂存当前根节点
    int temp = arr[root];

    // 从左孩子开始
    int child = 2 * root + 1;

    while (child < heapSize) {

        // 如果存在右孩子，选择左右孩子中较大的一个
        if (child + 1 < heapSize &&
            arr[child] < arr[child + 1]) {
            ++child;
        }

        // 如果当前根节点已经不小于较大的孩子，调整结束
        if (temp >= arr[child]) {
            break;
        }

        // 将较大的孩子向上移动
        arr[root] = arr[child];

        // 继续向下一层调整
        root = child;
        child = 2 * root + 1;
    }

    // 将原根节点放入最终位置
    arr[root] = temp;
}

```

## 利用大顶堆进行排序

完成建堆后，数组已经满足大顶堆性质。下面进行排序：
基本步骤：

1. 将堆顶元素与当前堆的最后一个元素交换。
2. 当前最后一个元素已经到达最终位置，将堆的大小减 1。
3. 对剩余元素重新执行 HeapAdjust。
4. 重复上述过程，直到堆中只剩一个元素。

```C++

void HeapSort(vector<int>& arr) {
    int n = arr.size();

    // 第一步：建立初始大顶堆
    // 从最后一个非叶子节点开始，自下而上调整
    for (int i = n / 2 - 1; i >= 0; --i) {
        HeapAdjust(arr, i, n);
    }

    // 第二步：不断取出堆顶最大元素
    for (int i = n - 1; i > 0; --i) {

        // 将堆顶元素与当前堆末尾元素交换
        int temp = arr[0];
        arr[0] = arr[i];
        arr[i] = temp;

        // 对剩余 i 个元素重新调整大顶堆
        HeapAdjust(arr, 0, i);
    }
}

```

## 复杂度和稳定度分析

建堆阶段：

\[
O(n)
\]
每次 HeapAdjust 的最坏时间复杂度为：
\[
O(\log n)
\]

所以排序阶段：
\[
O(n\log n)
\]

空间复杂度：

\[
S(n)=O(1)
\]

稳定度：堆排序是不稳定排序

## 为什么自底向上建堆只要线性时间？

一次向下调整最坏需要 \(O(\log n)\)，但不是每个结点都能走到最底层。叶子不需要调整，倒数第二层最多向下走 1 层，倒数第三层最多走 2 层。

用 1 开始的编号，至少能向下走 j 层的结点，其最左侧第 j 层后代编号满足 \(2^ji\le n\)。所以能走第 j 步的结点至多有 \(\lfloor n/2^j\rfloor\) 个。把所有结点可能走的步数加起来：
\[
\sum_{j=1}^{\lfloor\log_2 n\rfloor}\left\lfloor\frac n{2^j}\right\rfloor
\le n\left(\frac12+\frac14+\frac18+\cdots\right)=n
\]
另外还要依次处理约一半的非叶子结点，建堆总时间为 \(\Theta(n)\)。

## 堆的插入、取顶和删除

已有向下调整 HeapAdjust，删除最大值时只需把最后一个元素搬到根，再向下调整。新插入的元素放在末尾，它没有孩子，只可能比双亲大，所以向上调整。

```C++
void HeapPush(vector<int>& a,int x){
    a.push_back(x);
    int i=int(a.size())-1;
    while(i>0){
        int p=(i-1)/2;
        if(a[p]>=x) break;
        a[i]=a[p];
        i=p;
    }
    a[i]=x;
}
bool HeapTop(const vector<int>& a,int& x){
    if(a.empty()) return false;
    x=a[0];
    return true;
}
bool HeapPop(vector<int>& a,int& x){
    if(!HeapTop(a,x)) return false;
    a[0]=a.back();
    a.pop_back();
    if(!a.empty()) HeapAdjust(a,0,int(a.size()));
    return true;
}
```

例如大顶堆 `5 3 4 2 1` 插入 6。6 先和下标 2 的 4 比，再和下标 0 的 5 比，最后得到 `6 3 5 2 1 4`。删除 6 时让 4 补到根，再和较大的孩子 5 调换，恢复为 `5 3 4 2 1`。取顶 \(O(1)\)，上下调整均为 \(O(\log n)\)，另需考虑 vector 偶尔扩容的开销。
