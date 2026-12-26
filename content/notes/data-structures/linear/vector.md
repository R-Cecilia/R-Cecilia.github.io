---
title: STL 中的线性表和分摊分析
description: 用 vector 和 list 比较迭代器、容量和扩容代价。
keywords: []
weight: 5
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/basics/complexity/"]
---
# STL 中的线性表和分摊分析

## 1 vector 和 list

`vector` 用连续空间存储，`list` 用双向链表存储。两者都有 `size()`、`empty()`、`front()`、`back()`、`push_back()`、`pop_back()` 和 `clear()`。取首尾和删除之前要先判空。

```C++
vector<int> a{1,3,5};
auto it=a.insert(a.begin()+1,2); // 在 3 前面插入 2
it=a.erase(it);                 // 返回指向 3 的迭代器
list<int> b(a.begin(),a.end());
b.push_front(0);
for(auto p=b.begin();p!=b.end();++p)
    cout<<*p<<" ";
```

`begin()` 指向第一个元素，`end()` 指向尾元素的下一个位置，区间是左闭右开的。`*p` 取值，`++p` 和 `--p` 分别前进和后退。vector 支持 `p+k`、迭代器相减、下标和带越界检查的 `at()`，list 要逐步移动，支持 `pop_front()`。

vector 重新分配空间后，旧迭代器全部失效。即使没有扩容，插入点及其后的迭代器也可能失效。list 插入不影响原结点的迭代器，删除只使被删结点的迭代器失效。

## 2 为什么要成倍扩容？

`size()` 是元素个数，`capacity()` 是不重新分配能容纳的元素个数。`reserve(100)` 预留容量，`resize(100)` 才会把元素个数改为 100。

假设从空表开始连续尾插 n 次，表满时要把原来的元素搬到新空间。

- 每次增加固定的 k 个位置，搬移次数为 \(k+2k+\cdots+mk\)，其中 \(m\) 约为 \(n/k\)。固定 k 时总时间为 \(\Theta(n^2)\)。
- 容量从 1 开始每次加倍，搬移次数是 \(1+2+4+\cdots+2^r<2n\)。加上 n 次写入，总时间为 \(\Theta(n)\)。

刚扩容时可能接近一半空间闲置，换来的是更少的搬移。具体增长倍数由实现决定。

**分摊分析**把整段操作的总开销分给每次操作。一次扩容仍可能花 \(O(n)\)，但倍增策略下尾插的分摊时间是 \(O(1)\)。这里没有假设任何输入概率，和平均情况分析要区分开。
