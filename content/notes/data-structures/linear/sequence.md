---
title: 线性表和顺序表
description: 线性表的基本操作、顺序存储和插入删除的移动次数。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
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
    if(capacity>INT_MAX/2) return false;
    int size=capacity ? 2*capacity : 10;
    int* p=(int*)realloc(elem,size*sizeof(int));
    if(!p) return false;
    elem=p;
    capacity=size;
    return true;
}
```

`realloc` 可能换一块地址，所以要用返回的新指针，原来指向表内元素的指针也要重新定位。先用 p 接收，申请失败时还能保留原表。C 的 `malloc/realloc` 对应 `free`，C++ 的 `new[]` 对应 `delete[]`，两套方式不能混用。

## 5 初始化、取值和定位

前面给出的是固定容量的插入和删除。下面把顺序表从建表到销毁连起来。沿用上面的 `SqList`，固定数组由对象自己管理。

课件里常用 `Status` 作返回类型。`OK` 为 1，`ERROR` 为 0，`INFEASIBLE` 为 -1，`OVERFLOW` 为 -2。要区分这些状态应写 `status==OK`，负数转换为 bool 也是真。下面只有成功、失败两种结果的函数直接用 bool，取出的元素通过引用带回。

```C++
void InitList(SqList& L){ L.length=0; }
bool ListEmpty(const SqList& L){ return L.length==0; }
int ListLength(const SqList& L){ return L.length; }
void ClearList(SqList& L){ L.length=0; }

bool GetElem(const SqList& L,int i,int& e){
    if(i<1 || i>L.length) return false;
    e=L.elem[i-1];
    return true;
}

bool Equal(int x,int y){ return x==y; }
int LocateElem(const SqList& L,int e,
               bool (*compare)(int,int)=Equal){
    for(int j=0;j<L.length;j++)
        if(compare(L.elem[j],e)) return j+1;
    return 0;
}
```

假设 L 为 `(4,7,4)`。`GetElem(L,3,e)` 成功后 e 为 4，`LocateElem(L,4)` 返回 1。若将比较函数换成 `[](int a,int b){return a>b;}`，查找第一个大于 4 的元素，返回 2。位序从 1 开始，0 正好可以表示失败。

## 6 前驱、后继和遍历

```C++
bool PriorElem(const SqList& L,int x,int& e){
    int i=LocateElem(L,x);
    return i>1 && GetElem(L,i-1,e);
}
bool NextElem(const SqList& L,int x,int& e){
    int i=LocateElem(L,x);
    return i>0 && GetElem(L,i+1,e);
}
bool ListTraverse(const SqList& L,bool (*visit)(int)){
    for(int i=0;i<L.length;i++)
        if(!visit(L.elem[i])) return false;
    return true;
}
```

这里取第一次出现的 x。上例中 4 的前驱不存在，后继为 7。`NextElem` 要先检查 `i>0`，否则查找失败时 i 为 0，取 i+1 恰好会错误地取到第一个元素。遍历时回调返回 false 就提前停止，例如检查所有成绩是否合法，遇到第一个负分就可以退出。

## 7 动态顺序表怎样建表和销毁？

沿用第 4 节的 Grow。初始指针必须为空，第一次 `realloc(nullptr,...)` 相当于申请空间。下面约定容量在 int 范围内，表只存 int。

```C++
struct DynamicList{
    int* elem=nullptr;
    int length=0,capacity=0;
};
bool InitList(DynamicList& L){
    if(L.elem) return false;
    return Grow(L.elem,L.capacity);
}
bool ListInsert(DynamicList& L,int i,int x){
    if(!L.elem || i<1 || i>L.length+1) return false;
    if(L.length==L.capacity && !Grow(L.elem,L.capacity))
        return false;
    for(int j=L.length;j>=i;--j) L.elem[j]=L.elem[j-1];
    L.elem[i-1]=x;
    ++L.length;
    return true;
}
void ClearList(DynamicList& L){ L.length=0; }
void DestroyList(DynamicList& L){
    free(L.elem);
    L.elem=nullptr;
    L.length=L.capacity=0;
}
```

从空表按输入顺序建表，每次调用 `ListInsert(L,L.length+1,x)`。若中途申请失败，已有元素仍在原表中，可以销毁后报告失败。用裸指针管理空间时不能直接复制整个结构体，否则两张表会指向同一块内存。

| 操作 | 时间 | 原因 |
| --- | --- | --- |
| 判空、长度、按位序取值、清空 int 表 | \(O(1)\) | 只读写长度或指定单元 |
| 按值查找、按值求前驱后继 | 最坏 \(O(n)\) | 先定位 |
| 遍历 | \(O(n)\) | 访问每个元素，假设单次访问为常数时间 |
| 在中间插入、删除 | 最坏 \(O(n)\) | 搬移后面的元素 |

清空后还可以沿用原容量，销毁后要重新初始化。固定数组随 SqList 对象一起销毁，不能对它调用 free。

## 8 动态表删除后要不要重新申请空间？

```C++
bool ListDelete(DynamicList& L,int i,int& e){
    if(i<1 || i>L.length) return false;
    e=L.elem[i-1];
    for(int j=i;j<L.length;j++) L.elem[j-1]=L.elem[j];
    --L.length;
    return true;
}
bool CreateList(DynamicList& L,const vector<int>& input){
    if(!InitList(L)) return false;
    for(int x:input){
        if(!ListInsert(L,L.length+1,x)){
            DestroyList(L);
            return false;
        }
    }
    return true;
}
```

假设容量为 10，当前表为 `(2,3,5,8)`。删除第 2 位时，先把 3 保存到 e，再依次把 5 和 8 前移，最后将长度改为 3。数组第 4 个单元可能仍然是 8，但已经不属于表，不需要立即 realloc。下一次尾插可以直接复用这个单元。

查找、取值、求前驱后继和遍历只依赖 elem 和 length。把第 5、6 节只读函数的参数类型从 `const SqList&` 换成 `const DynamicList&` 即可，固定容量和动态容量的区别主要出现在初始化、扩容和销毁时。
