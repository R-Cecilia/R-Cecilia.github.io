---
title: 折半插入排序
description: 相比直接插入排序的核心改进是:直接插入排序通过顺序查找确定插入位置，而折半插入排序通过二分查找确定插入位置。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-15T19:45:38+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
aliases: ["/notes/数据结构与算法设计/sort/02_binary-inseretion-sort/"]
relations: ["/notes/algorithms/search/binary/"]
---
# 折半插入排序（Binary Insertion Sort） {#折半插入排序binary-insertion-sort}

## 主要内容

相比直接插入排序的核心改进是:直接插入排序通过顺序查找确定插入位置，而折半插入排序通过二分查找确定插入位置。

注意:折半插入排序只优化了查找时间，并没有消除元素移动的过程

折半插入排序采用二分查找：

1. 取有序区间的中间位置。
2. 比较待插入元素与中间元素的大小。
3. 根据比较结果，将查找范围缩小一半。
4. 重复上述过程，直到找到插入位置。
5. 将插入位置之后的所有元素向后移动一位。
6. 插入待排序元素。

```C++
void BinaryInsertionSort(vector<int>& a){
    int length=a.size();

    for(int i=1;i<length;i++){

        //已经有序，进入下一次循环
        if(a[i]>=a[i-1])
            continue;

        //在已经有序的区间进行二分查找
        int low=0;
        int high=i-1;
        int key=a[i];

        while(low <= high){
            int mid=low+(high - low) / 2;

            if(key<a[mid])
                high=mid-1;
            else
                low=mid+1;
        }

        //将插入位置之后的元素依次后移
        for(int j=i - 1; j >= low;j--){
            a[j+1]=a[j];
        }

        //插入key
        a[low]=key;
    }
}
```

复杂度分析：
最好时间复杂度 \(O(n)\)，这里已经有序时会直接跳过查找。若每一轮都执行折半查找，则为 \(O(n\log n)\)。
平均时间复杂度 \(O(n^2)\)
最坏时间复杂度 \(O(n^2)\)
空间复杂度 \(O(1)\)
