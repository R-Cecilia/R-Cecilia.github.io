---
title: 数据结构
weight: 4
summary_short: 线性表、栈和队列、串、数组、树、图与并查集
description: 线性表、栈和队列、串、数组、树、图与并查集
relations: ["/notes/algorithms/"]
notebook_color: jade
notebook_icon: /images/notebooks/tree.svg
---

数据结构描述数据之间的关系，也决定了程序如何存取这些数据。例如，表示一张道路稀疏的地图时，邻接表只需记录实际相连的地点，而邻接矩阵要为每一对地点保留位置。

这本笔记从逻辑结构和存储结构讲起，记录线性表、栈和队列的实现，讨论串的匹配、数组的压缩存储、二叉树的遍历与赫夫曼编码。图的部分比较邻接矩阵和邻接表，记录深度优先与广度优先搜索的过程。高级数据结构部分介绍并查集如何合并集合、判断两个元素是否连通。

## 基本操作速查

| 想练习的操作 | 对应笔记 |
| --- | --- |
| 取第 i 项、按值查找、求前驱后继、插入和删除 | [顺序表](/notes/data-structures/linear/sequence/) · [单链表](/notes/data-structures/linear/linked/) |
| 尾插、拼接、双向遍历、删除尾结点 | [循环链表和双向链表](/notes/data-structures/linear/circular/) |
| 有序归并、逐项建表、合并同类项 | [线性表的合并和一元多项式](/notes/data-structures/linear/merge/) |
| 取栈顶、进出栈、扩容、队头队尾和循环判满 | [栈](/notes/data-structures/stack-queue/stack/) · [队列](/notes/data-structures/stack-queue/queue/) |
| 复制、连接、取子串、定位、替换 | [堆串](/notes/data-structures/strings/heap/) · [KMP](/notes/data-structures/strings/kmp/) |
| 多维下标定位、压缩和转置 | [数组](/notes/data-structures/arrays/address/) · [稀疏矩阵](/notes/data-structures/arrays/transpose/) |
| 查双亲和兄弟、增删子树、遍历、重构 | [树的基本操作](/notes/data-structures/trees/operations/) · [遍历](/notes/data-structures/trees/traversal/) · [建树](/notes/data-structures/trees/build/) |
| 查找、插入、删除和调整 | [二叉排序树](/notes/algorithms/search/bst/) · [AVL 树](/notes/algorithms/search/avl/) · [散列表](/notes/algorithms/search/hash/) · [堆](/notes/algorithms/sorting/heap/) |
| 建图、修改顶点和边、查询邻接点、判断连通性 | [图的存储](/notes/data-structures/graph/storage/) · [图的基本操作](/notes/data-structures/graph/operations/) · [图的遍历](/notes/data-structures/graph/traversal/) · [并查集](/notes/data-structures/advanced/dsu/) |

示例使用 C++17，省略公共头文件和 `using namespace std;`。同一篇里后面的操作会沿用前面定义的结构体。练习时可以先手写空表、只有一个元素、插入首尾和删除最后一个元素这几种情况，再对照代码检查下标和指针。
