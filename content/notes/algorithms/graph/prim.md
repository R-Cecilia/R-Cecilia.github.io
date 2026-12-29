---
title: Prim 算法
description: 每次选择连接生成树与外部顶点的最轻边，逐步扩展生成树。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-15T20:34:59+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/graph/05_最小生成树的prim算法/"]
relations: ["/notes/algorithms/greedy/principles/"]
---
# Prim 算法

## 核心思想

Prim 算法的思想可以概括为：

先选择一个起始顶点，然后不断从已经加入生成树的顶点集合和外部顶点集合之间，选择权值最小的边。

我们先定义两个集合：

- \(U\)：已经加入最小生成树的顶点集合。
- \(V-U\)：尚未加入最小生成树的顶点集合。
  初始时：
  \[
  U=\{v_0\}
  \]

之后不断执行：

1. 找到连接 U 和 V-U 的最小权值边。
2. 将这条边加入生成树。
3. 将边在 V-U 中的那个顶点加入 U。
   直到：
   \[
   U=V
   \]

此时已经有 \(n-1\) 条边，最小生成树构造完成。

## Prim算法的关键：closedge[] 辅助数组

我们刚才每次都需要计算：
每个尚未加入生成树的顶点，到当前生成树顶点集合 U 的最小权值。

如果每次都重新扫描 U 中所有顶点，会产生大量重复工作。
因此，PPT 引入辅助数组：

```C++
// 每个元素有两个字段：
struct Closedge {
    int adjvex; //取得这个最小权值时，对应的 U 中顶点
    int lowcost;//当前集合外顶点到 U 中顶点的最小权值
};

Closedge closedge[MAXN]; // MAXN 为顶点数上限
//例如
//closedge[V1] = {V2, 5}表示：目前 V1 到 U 中的最近连接点是 V2，边权为 5。
```

辅助数组如何更新？
假设刚刚把顶点 k 加入 U。

那么对于每一个仍在 U 外的顶点 i：

我们只需要比较：
\[
lowcost[i]
\]

和：
\[
G.arcs[k][i]
\]

如果新加入的顶点 k 与 i 的边更小，就更新：
\[
lowcost[i]=G.arcs[k][i]
\]

\[
adjvex[i]=k
\]

否则保持原来的值。

这样就不需要每次重新遍历整个 U。

这就是 Prim 算法实现中的核心优化。

## Prim 算法的时间复杂度

采用邻接矩阵和辅助数组实现。

每一轮：

- 扫描辅助数组寻找最小值：\(O(n)\)。
- 更新辅助数组：\(O(n)\)。
  一共需要加入 \(n-1\) 个顶点。

因此：
\[
\boxed{T(n)=O(n^2)}
\]

## 为什么每一步都能这样选？

用归纳法证明，已经选出的边总能同时包含在某棵最小生成树 T 中。开始时没有选边，显然成立。下一条最轻跨集合边 e 若已在 T 中，直接加入即可。否则把 e 加入 T 形成回路，回路中还有另一条跨集合边 f。原来选好的边都在 U 内部，所以删去 f 不会破坏已经做出的选择。又因为 \(w(e)\le w(f)\)，交换后仍是一棵最小生成树。

实现时若允许零权边，要单独用 visited 标记是否加入，不能仅用 `lowcost==0` 判断。若余下的最小代价是无穷大，说明图不连通。

## 用邻接矩阵实现 Prim

把 closedge 的两列分别写成 low 和 from。low 记录到已选集合最近的一条边的权，from 记录这条边在集合内的端点。以下假设无向矩阵对称，缺边记为 LLONG_MAX，边权小于这个值，总和在 long long 范围内。

```C++
bool Prim(const vector<vector<long long>>& a,int start,
          vector<pair<int,int>>& tree,long long& total){
    int n=a.size();
    tree.clear();
    total=0;
    if(start<0 || start>=n) return false;
    vector<bool> used(n);
    vector<long long> low(n,LLONG_MAX);
    vector<int> from(n,-1);
    low[start]=0;
    for(int i=0;i<n;i++){
        int u=-1;
        for(int v=0;v<n;v++)
            if(!used[v] && (u==-1 || low[v]<low[u])) u=v;
        if(u==-1 || low[u]==LLONG_MAX){
            tree.clear(); total=0;
            return false;
        }
        used[u]=true;
        if(from[u]!=-1) tree.push_back({from[u],u});
        total+=low[u];
        for(int v=0;v<n;v++)
            if(!used[v] && a[u][v]<low[v]){
                low[v]=a[u][v];
                from[v]=u;
            }
    }
    return true;
}
```

仍用[图的遍历](/notes/data-structures/graph/traversal/)中的边 AB(4)、AC(2)、BC(1)、BD(5)、CD(8)、CE(10)、DE(2)、DF(6)、EF(3)。从 A 开始，表中 A4 代表连接到 A 的边权为 4，横线表示已经加入。

| 本轮加入 | B | C | D | E | F | 总权值 |
| --- | --- | --- | --- | --- | --- | --- |
| A | A4 | A2 | ∞ | ∞ | ∞ | 0 |
| C | C1 | — | C8 | C10 | ∞ | 2 |
| B | — | — | B5 | C10 | ∞ | 3 |
| D | — | — | — | D2 | D6 | 8 |
| E | — | — | — | — | E3 | 10 |
| F | — | — | — | — | — | 13 |

加入 C 后，B 原来可以通过 AB 接入，权值为 4，现在 CB 更便宜，于是把 A4 改成 C1。这里比较的只是边权 1，不需要加上从 A 到 C 的距离。
