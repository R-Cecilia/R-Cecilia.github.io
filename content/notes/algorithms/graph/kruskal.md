---
title: Kruskal 算法
description: 按边权从小到大选边，利用并查集避免形成环。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-15T20:35:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/graph/06_最小生成树的kruskal算法/"]
relations: ["/notes/data-structures/advanced/dsu/", "/notes/algorithms/greedy/principles/"]
---
# 最小生成树的 Kruskal 算法

## 核心思想

Kruskal 算法的核心思想：

将图中的所有边按照权值从小到大排序，然后依次检查每条边，只有当这条边连接两个不同的连通分量时，才将它加入生成树。

具体过程：

1. 初始时，每个顶点都是一个独立的连通分量。
2. 将所有边按照权值从小到大排序。
3. 取出当前权值最小的边。
4. 如果两个端点属于不同连通分量，就选择这条边，并合并两个分量。
5. 如果两个端点已经属于同一个连通分量，就舍弃这条边。
6. 重复上述过程，直到选择了 \(n-1\) 条边。

## Kruskal 的关键：并查集（Disjoint Set Union）

有关并查集的内容参见并查集知识点，此处不详细展开（并查集本身的构建和优化也是一个颇有意思的过程，详细见**并查集**）。
并查集是一个专门用于维护若干个互不相交的集合，并快速判断两个元素是否属于同一个集合的数据结构。
并查集的主要操作是Find（查找元素在自己集合所在的代表元），Union（合并两个元素所在的集合）以及判断两个元素是否在同一个集合。

由于并查集具有这样良好的特性，所以，当我们使用 Kruskal 算法时，对于我们所研究的当前权值最小的边，我们只需要使用并查集的操作来判断该条边的左右两个顶点是否属于同一个集合。如果属于，则舍弃该条边（加上该条边会产生回路）；如果不属于，则将该边加入最小生成树，两端点利用并查集的合并操作进行集合的合并。

为什么不直接使用 DFS 判断连通性？
理论上可以，但每次检查一条边，都重新进行一次图遍历，效率会比较低。

## Prim 算法和 Kruskal 算法的对比

| 比较维度       | Prim                  | Kruskal                      |
| -------------- | --------------------- | ---------------------------- |
| 出发点         | 顶点                  | 边                           |
| 核心思想       | 扩展生成树顶点集合    | 逐步合并连通分量             |
| 每次选择       | U 与 V-U 之间的最小边 | 全图尚未处理的最小边         |
| 防止回路       | 新加入一个集合外顶点  | 检查两个端点是否属于不同集合 |
| 主要辅助结构   | closedge[]            | 边集合、并查集               |
| PPT 实现复杂度 | \(O(n^2)\)            | \(O(e\log e)\)               |
| 适用场景       | 稠密图                | 通常更适合稀疏图             |

补充一个知识点：
Kruskal 的常见实现：

假设有 \(n\) 个顶点、\(e\) 条边。

- 对所有边排序：\(O(e\log e)\)。
- 并查集查询和合并：总时间接近线性。
  所以通常写成：
  \[
  \boxed{O(e\log e)}
  \]

## 按边权一步一步选边

沿用 [Prim 的例子](/notes/algorithms/graph/prim/)。顶点从 0 编号，按 A 到 F 对应 0 到 5。边按权值升序处理，同权边按端点编号排序。

| 边 | 权值 | 选择结果 |
| --- | --- | --- |
| BC | 1 | 合并 B、C |
| AC | 2 | A 加入 BC |
| DE | 2 | 合并 D、E |
| EF | 3 | F 加入 DE |
| AB | 4 | A、B 已经通过 C 连通，跳过 |
| BD | 5 | 连通 ABC 和 DEF，结束 |

6 个顶点已经选出 5 条边，总权值为 \(1+2+2+3+5=13\)。其余边无需继续判断。

```C++
struct Edge{ int u,v,w; };
bool Kruskal(int n,vector<Edge> edges,vector<Edge>& tree,long long& total){
    tree.clear(); total=0;
    if(n<=0) return false;
    vector<int> parent(n),sz(n,1);
    iota(parent.begin(),parent.end(),0);
    auto findRoot=[&](int x){
        while(x!=parent[x]){
            parent[x]=parent[parent[x]];
            x=parent[x];
        }
        return x;
    };
    sort(edges.begin(),edges.end(),[](Edge a,Edge b){
        return tie(a.w,a.u,a.v)<tie(b.w,b.u,b.v);
    });
    for(auto e:edges){
        int x=findRoot(e.u),y=findRoot(e.v);
        if(x==y) continue;
        if(sz[x]<sz[y]) swap(x,y);
        parent[y]=x;
        sz[x]+=sz[y];
        tree.push_back(e);
        total+=e.w;
        if(int(tree.size())==n-1) break;
    }
    return int(tree.size())==n-1;
}
```

输入时每条无向边只存一次，端点编号须在 0 到 n−1 之间。若所有边都处理完仍不足 n−1 条，返回 false。这时保留下来的 tree 是最小生成森林，total 是森林的总权值。并查集的两个优化见[并查集](/notes/data-structures/advanced/dsu/)。
