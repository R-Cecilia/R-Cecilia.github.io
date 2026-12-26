---
title: 归并排序
description: 归并排序是经典的分治算法 它和快速排序有一个共同点：都采用分治思想，将一个规模较大的排序问题拆分成若干个规模较小的问题，再逐步解决。
keywords: []
weight: 9
status: learned
draft: false
date: '2026-12-15T19:46:21+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
aliases: ["/notes/数据结构与算法设计/sort/08_merge-sort/"]
---
# 归并排序（Merge Sort） {#归并排序-merge-sort}

归并排序是经典的分治算法
它和快速排序有一个共同点：都采用分治思想，将一个规模较大的排序问题拆分成若干个规模较小的问题，再逐步解决。

核心思想：不断将数组拆分成更小的子序列，直到每个子序列只有一个元素，再将这些有序子序列两两合并，最终得到完整的有序数组。

## 主要内容

归并，就是将两个或两个以上的有序表合并成一个新的有序表。
归并排序的基本思想：归并排序主要分为两个阶段：

1. 分解（Divide）：不断将数组从中间拆分成两个子数组，直到每个子数组只有一个元素。
2. 合并（Merge）：将两个已经有序的子数组合并成一个更大的有序数组，直到整个数组有序。

```C++
//合并两个有序子数组
void Merge(vector<int>& arr,vector<int>& temp,int left,int mid,int right){
    int i=left; //左侧子数组的指针
    int j=mid+1;//右侧子数组的指针
    int k=left;  //辅助数组的指针

    //比较两个子数组的当前元素，较小的先放入 temp
    while(i<=mid && j <= right){
        if(arr[i] <= arr[j]){
            temp[k++] = arr[i++];
        }
        else{
            temp[k++] = arr[j++];
        }
    }

    //复制左侧子数组的剩余元素
    while(i <= mid){
        temp[k++] = arr[i++];
    }

    //复制右侧子数组的剩余元素
    while(j <= right){
        temp[k++] = arr[j++];
    }

    // 将合并后的有序区间复制回原数组
    for(int p=left; p<= right; p++){
        arr[p] = temp[p];
    }
}

//递归拆分和合并
void MSort(vector<int>& arr,vector<int>& temp,int left,int right){
    //递归结束条件：区间只有一个元素
    if(left>=right){
        return;
    }

    //从中间位置拆分
    int mid=left+(right - left) / 2;

    //递归排序左侧子数组
    MSort(arr, temp, left,mid);

    //递归排序右侧子数组
    MSort(arr,temp,mid+1,right);

    //合并两个已经有序的子数组
    Merge(arr,temp,left,mid,right);
}

//递归归并排序
void MergeSort(vector<int>& arr){
    int n=arr.size();

    if(n <= 1)
        return;

    //创造与原数组大小相等的辅助数组
    vector<int> temp(n);

    //对整个数组进行递归归并排序
    MSort(arr,temp,0,n-1);
    }

//迭代归并排序
/* 递归归并排序：
- 从整个数组开始，不断向下拆分。
- 拆分到单个元素后，再逐层向上合并。
迭代归并排序则反过来：
- 一开始将每个元素看成一个长度为 1 的有序子序列。
- 每次将相邻的两个有序子序列合并。
- 每一轮将子序列长度扩大一倍。*/

void MergeSortIterative(vector<int>& arr) {
    int n = arr.size();

    // 辅助数组
    vector<int> temp(n);

    // 当前有序子序列的长度
    for (int len = 1; len < n; len *= 2) {

        // 每次处理两个相邻的有序子序列
        for (int left = 0; left < n; left += 2 * len) {

            int mid = min(left + len - 1, n - 1);
            int right = min(left + 2 * len - 1, n - 1);

            // 只有左右两个子序列都存在时才需要合并
            if (mid < right) {
                Merge(arr, temp, left, mid, right);
            }
        }
    }
}

```

| 情况 | 时间复杂度 |
| --- | --- |
| 最好 | \(O(n\log n)\) |
| 平均 | \(O(n\log n)\) |
| 最坏 | \(O(n\log n)\) |

空间复杂度：\(O(n)\)

稳定性：归并排序是稳定排序
