---
title: Dijkstra 最短路径算法
description: 在非负权图中通过松弛操作计算单源最短路径。
keywords: []
weight: 6
status: learned
draft: false
date: '2026-12-15T20:35:38+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
aliases: ["/notes/数据结构与算法设计/graph/10_最短路径问题/"]
relations: ["/notes/data-structures/graph/storage/"]
---
# 最短路径问题

## 1 基本概念

假设有一个带权有向图：

- 顶点表示城市。
- 有向边表示城市之间的道路。
- 边的权值表示两个城市之间的距离。
  现在给定一个起点 A 和一个终点 F，要求找到从 A 到 F 的一条路径，使得路径上所有边的权值之和最小。

因此，最短路径问题就是：
\[
\boxed{
\min\sum_{e\in P}w(e)
}
\]

其中 P 是从起点到终点的一条路径。

最短路径问题有不同的研究范围：
| 类型 | 解决的问题 | 典型算法 |
| --- | --- | --- |
| 单源最短路径 | 一个起点到其他所有顶点 | Dijkstra（边权非负） |
| 全源最短路径 | 任意两个顶点之间 | Floyd–Warshall |

本节重点是单源最短路径。
例如，给定 A 作为源点，我们希望一次性求出：

- A 到 B 的最短距离。
- A 到 C 的最短距离。
- A 到 D 的最短距离。
- A 到其他所有顶点的最短距离。

## 2 Dijkstra 算法

### 2.1 核心思想

Dijkstra 算法的核心思想是：

每次从尚未确定最短路径的顶点中，选择当前距离源点最近的顶点，将其最短路径确定下来。

这里有一个非常重要的概念。

我们把所有顶点分成两个集合：

- \(S\)：已经确定最短路径的顶点集合。
- \(V-S\)：尚未确定最短路径的顶点集合。
  初始时：
  \[
  S=\{v_0\}
  \]

也就是说，起点到自己的最短距离显然为 0，因此起点可以直接加入 S。

之后不断执行：

1. 在 V-S 中找到当前距离起点最近的顶点 u。
2. 将 u 加入 S，确定它的最短路径。
3. 利用 u 更新其他尚未确定的顶点的最短距离。
4. 重复，直到所有可达顶点都确定。

### 2.2 辅助数组D

引入一个非常重要的辅助数组：
\[
D[i]
\]

它表示：

当前已知的从源点 v0 到顶点 vi 的最短路径长度。

初始化时：
\[
D[i]=arcs[v_0][i]
\]

也就是说，先直接使用源点到其他顶点的边权作为初始距离。

如果两个顶点之间没有直接的边：
\[
D[i]=\infty
\]

### 2.3 路径松弛

假设我们已经确定了 A 到 C 的最短距离：
\[
D[C]=2
\]

现在发现：
\[
C\rightarrow D,\quad w(C,D)=3
\]

那么我们可以得到一条新的路径：
\[
A\rightarrow C\rightarrow D
\]

它的长度为：
\[
D[C]+w(C,D)=2+3=5
\]

如果原来：
\[
D[D]=8
\]

那么显然新路径更短，于是更新：
\[
D[D]=5
\]

一般公式：
\[
\boxed{
D[v]=\min(D[v],D[u]+w(u,v))
}
\]

这就是松弛操作。

### 2.4 完整算法分析

第一步：初始化：初始化已经知道最短路径的顶点S和原点到其他各顶点的最短路径
第二步：寻找当前距离最短的顶点
从所有尚未加入 S 的顶点中，找到：
\[
\boxed{D[u]=\min_{v\in V-S}D[v]}
\]

将 u 加入 S。
第三步：更新其他顶点的距离

对于所有尚未加入 S 的顶点 v：
\[
D[v]=\min(D[v],D[u]+arcs[u][v])
\]

第四步：重复

```C++
void Dijkstra(
    const vector<vector<long long>>& arcs,
    int v0,
    vector<long long>& D,
    vector<int>& pre
) {
    int n = arcs.size();

    const long long INF = LLONG_MAX / 4;

    vector<bool> final(n, false);

    // 初始化
    D.resize(n, INF);
    pre.assign(n, -1);

    D[v0] = 0;

    for (int v = 0; v < n; v++) {
        D[v] = arcs[v0][v];

        if (arcs[v0][v] != INF && v != v0)
            pre[v] = v0;
    }

    D[v0] = 0;
    final[v0] = true;

    // 逐步确定其余顶点的最短路径
    for (int i = 1; i < n; i++) {

        int u = -1;
        long long minDist = INF;

        // 寻找V-S中距离最小的顶点
        for (int v = 0; v < n; v++) {
            if (!final[v] && D[v] < minDist) {
                minDist = D[v];
                u = v;
            }
        }

        // 剩余顶点均不可达
        if (u == -1)
            break;

        // 将u加入S
        final[u] = true;

        // 更新其他顶点的距离
        for (int v = 0; v < n; v++) {

            if (!final[v] &&
                arcs[u][v] != INF &&
                D[u] + arcs[u][v] < D[v]) {

                D[v] = D[u] + arcs[u][v];
                pre[v] = u;
            }
        }
    }
}
```

## 算法的时间复杂度分析

时间复杂度为：
\[
\boxed{O(n^2)}
\]

## 如何还原路径？

以课件中的 \(v_0\) 为起点，到 \(v_5\) 的最短距离为 60。沿 pre 反查得到 \(v_5,v_3,v_4,v_0\)，逆置后才是实际路线，各段长度为 30、20、10。到 \(v_1\) 的距离仍为无穷大，表示不可达。

Dijkstra 每次比较的是从源点出发的累计距离。若存在更短路线，它第一次离开已确定集合时，到达的那个顶点就应该有更小的暂定距离，因为后面的非负边不可能让路程减少。这也说明了为什么算法要求边权非负。Prim 比较的则只是连接两个集合的单条边权。
