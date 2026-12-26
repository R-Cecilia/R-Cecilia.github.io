---
title: 线性表和顺序表
description: 线性表的基本操作、顺序存储和插入删除的移动次数。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 线性表和顺序表

## 1 线性表（List）

线性表是由 n 个类型相同的数据元素组成的有限序列：
\[
L=(a_1,a_2,\ldots,a_n)
\]

n 为表长，n 为 0 时为空表。非空表有唯一的第一个元素和最后一个元素。除第一个元素外，每个元素有唯一的直接前驱，除最后一个元素外，每个元素有唯一的直接后继。

这里有两个容易混淆的操作：

- `GetElem(L,3,e)` 给定位序，取出第 3 个元素。
- `LocateElem(L,e,compare)` 给定元素，返回第一个满足比较条件的位序，找不到时返回 0。

例如 \(L=(4,7,4)\)，取第 3 个得到 4，查找 4 得到 1。`PriorElem` 和 `NextElem` 分别取指定元素的直接前驱和后继，首元没有前驱，尾元没有后继。

`InitList` 建立空表，`ListEmpty` 判空，`ListLength` 求长度，`ListTraverse` 按顺序对每个元素调用访问函数。`ClearList` 清空后表仍存在，`DestroyList` 连表占用的空间也释放掉。

## 2 顺序表

把元素依次存放在一片连续的存储空间中。设一个元素占 l 个字节，那么
\[
LOC(a_i)=LOC(a_1)+(i-1)l
\]
所以按位序取元素只需要 \(O(1)\) 时间，这叫随机存取。按值顺序查找最坏仍需 \(O(n)\)。

```C++
struct SqList{
    int elem[100];
    int length=0;
};
```

表长是已经存了多少个元素，容量是最多能存多少个。这里位序从 1 开始，数组下标从 0 开始。

## 3 插入和删除

在 \( (2,5,8) \) 的第 2 个位置插入 3，先把 8 后移，再把 5 后移。如果先移动 5，原来的 8 就被覆盖了。

```C++
bool ListInsert(SqList& L,int i,int e){
    if(i<1 || i>L.length+1 || L.length==100) return false;
    for(int j=L.length;j>=i;j--)
        L.elem[j]=L.elem[j-1];
    L.elem[i-1]=e;
    L.length++;
    return true;
}

bool ListDelete(SqList& L,int i,int& e){
    if(i<1 || i>L.length) return false;
    e=L.elem[i-1];
    for(int j=i;j<L.length;j++)
        L.elem[j-1]=L.elem[j];
    L.length--;
    return true;
}
```

插入位置有 \(n+1\) 个，删除位置只有 n 个。假设各种位置等可能：

| 操作 | 移动次数 | 平均移动次数 |
| --- | --- | --- |
| 在第 i 个位置插入 | \(n-i+1\) | \(n/2\) |
| 删除第 i 个元素 | \(n-i\) | \((n-1)/2\) |

尾部操作不需要移动，表头操作移动最多。两者平均时间复杂度都是 \(O(n)\)。

## 4 动态分配

把数组换成指针，另外记录 `length` 和 `listsize`。初始化时用 `malloc` 分配初始容量，表满时再扩容。

```C++
bool Grow(int*& elem,int& capacity){
    int size=capacity ? 2*capacity : 10;
    int* p=(int*)realloc(elem,size*sizeof(int));
    if(!p) return false;
    elem=p;
    capacity=size;
    return true;
}
```

`realloc` 可能换一块地址，所以要用返回的新指针，原来指向表内元素的指针也要重新定位。先用 p 接收，申请失败时还能保留原表。C 的 `malloc/realloc` 对应 `free`，C++ 的 `new[]` 对应 `delete[]`，两套方式不能混用。
