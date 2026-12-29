---
title: 并查集
description: 
  并查集是一种用于维护若干互不相交集合的数据结构，核心支持两类操作：查询某个元素属于哪个集合（Find），以及把两个集合合并（Union）。它特别适合处理动态连通性问题；配合路径压缩和按秩/大小合并后，实际运行效率非常接近常数时间。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-15T20:35:15+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/graph/07_并查集/"]
---
# 并查集（Disjoint Set Union，DSU）

并查集是一种用于维护若干互不相交集合的数据结构，核心支持两类操作：查询某个元素属于哪个集合（Find），以及把两个集合合并（Union）。它特别适合处理动态连通性问题；配合路径压缩和按秩/大小合并后，实际运行效率非常接近常数时间。

## 核心结构

并查集通常把每个集合表示成一棵树，每个元素保存一个 parent 指针，树根代表整个集合。初始化时每个元素各自成集，即 parent[x] = x；两个元素拥有相同的根节点，就意味着它们属于同一个集合。

## Find：查询集合归属

Find(x) 沿着父指针找到 x 所在树的根。常用的**路径压缩（Path Compression）**会在查询过程中直接把沿途节点连接到根，例如 parent[x] = Find(parent[x])，使树越来越扁平，后续查询因此显著加快。

## Union：合并两个集合

Union(a, b) 先分别找到 a 和 b 的根；若根相同，两者本来就在同一集合，否则把一棵树的根连接到另一棵树。再配合按秩合并（Union by Rank）或按大小合并（Union by Size），让较小或较浅的树挂到较大的树上，可以避免树退化得过深。

## 为什么效率很高

同时采用路径压缩 + 按秩/大小合并时，对 \(n\) 个元素执行 \(m\) 次操作的总复杂度为 \(O(m\alpha(n))\)，其中 \(\alpha(n)\) 是反阿克曼函数。它增长极其缓慢，在任何现实规模的数据中都可以近似看作常数，因此单次 Find/`Union` 的摊还成本几乎是 \(O(1)\)。

## 典型应用

并查集最擅长回答“这两个东西现在是否连通？”这类问题，常用于 Kruskal 最小生成树算法、无向图连通分量、动态添加边后的连通性判断、检测无向图是否形成环，以及网格中的岛屿合并等场景。它的局限也很明确：合并容易，拆分困难，因此不适合需要频繁删除边或拆开集合的问题。

## 把查找和合并写成代码

用 size 记录以某个根为代表的集合大小，groups 记录还剩几个集合。只有根上的 size 才是当前集合的大小，查询时要先找根。下面约定编号为 0 到 n−1。

```C++
struct DSU{
    vector<int> parent,sz;
    int groups;
    explicit DSU(int n):parent(n),sz(n,1),groups(n){
        iota(parent.begin(),parent.end(),0);
    }
    int Find(int x){
        if(parent[x]!=x) parent[x]=Find(parent[x]);
        return parent[x];
    }
    bool Union(int a,int b){
        a=Find(a); b=Find(b);
        if(a==b) return false;
        if(sz[a]<sz[b]) swap(a,b);
        parent[b]=a;
        sz[a]+=sz[b];
        --groups;
        return true;
    }
    bool Same(int a,int b){ return Find(a)==Find(b); }
    int Size(int a){ return sz[Find(a)]; }
};
```

依次执行下面几步，看路径压缩究竟修改了哪个位置。

| 操作 | parent[0..3] | 集合数 |
| --- | --- | --- |
| `DSU d(4)` | 0 1 2 3 | 4 |
| `d.Union(0,1)` | 0 0 2 3 | 3 |
| `d.Union(2,3)` | 0 0 2 2 | 2 |
| `d.Union(0,2)` | 0 0 0 2 | 1 |
| `d.Find(3)` | 0 0 0 0 | 1 |

最后一次查找沿 3、2、0 到达根，返回时把 3 的双亲直接改成 0。再调用 `d.Union(1,3)` 会返回 false，集合数不会减为 0。初始化时间和空间均为 \(O(n)\)，之后的查询和合并按前面的分摊复杂度计算。
