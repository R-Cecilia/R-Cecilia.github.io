---
title: 简单选择排序
description: 每轮从未排序区间选出最小元素，放到区间开头。
keywords: []
weight: 7
status: learned
draft: false
date: '2026-12-15T19:46:06+08:00'
lastmod: '2026-12-15T19:46:06+08:00'
aliases: ["/notes/数据结构与算法设计/sort/06_simple-selection-sort/"]
---
# 简单选择排序（Selection Sort） {#简单选择排序}

## 主要内容

核心思想：

每一趟从尚未排序的元素中，选择关键字最小的元素，将它放到当前待排序区间的最前面。

简单选择排序并不是每一趟都一定发生交换。只有找到的最小元素不在当前区间的第一个位置时，才需要交换。

```C++
void SelectionSort(vector<int>& arr){
    int n=arr.size();

    //最多进行 n-1 次排序
    for(int i=0;i<n-1;i++){

        //假设当前区间的第一个元素为最小元素
        int min_index = i;

        //在剩余未排序的元素里寻找最小元素
        for(int j = i + 1 ; j < n ; j++){
            if(arr[j] < arr[min_index])
               min_index=j;
        }

        //将最小元素与当前区间第一个元素交换
        if(min_index != i){
            int tmp=arr[i];
            arr[i]=arr[min_index];
            arr[min_index]=tmp;
        }
    }
}
```

复杂度分析：
最好时间 \(O(n^2)\)
平均时间 \(O(n^2)\)
最坏时间 \(O(n^2)\)
空间复杂度 \(O(1)\)

稳定性分析：
简单选择排序是不稳定排序
