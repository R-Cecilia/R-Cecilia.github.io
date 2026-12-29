---
title: 关键路径与 AOE 网
description: 用事件最早、最迟发生时间确定关键活动和工程工期。
keywords: []
weight: 5
status: learned
draft: false
date: '2026-12-15T20:35:30+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/graph/09_aoe-活动网络/"]
relations: ["/notes/algorithms/graph/topological/"]
---
# AOE 活动网络

前面学习的 AOV 网络描述任务之间的先后关系。
但是在实际工程领域，我们还需要考虑另外一个问题：
每项任务需要多少时间？整个工程最早什么时候可以完成？
这就是 AOE 网络需要解决的问题。

## AOE 网络

AOE（Activity On Edge）网络，即用边表示活动的网络。

与 AOV 网络不同，AOE 网络把活动放在边上。两者的具体区别见文末对比表。

这里需要重点理解 AOE 网络中两个概念。

活动（Activity）：

代表工程中的一个具体任务，例如设计、施工、测试等。

每条有向边代表一个活动，边上的权值代表活动所需时间。

事件（Event）：

代表某个阶段的完成状态。

举个例子：

假设事件 V1、V2 都指向 V3：
\[
V_1\rightarrow V_3
\]

\[
V_2\rightarrow V_3
\]

那么事件 V3 发生的前提是：从 V1 到 V3、从 V2 到 V3 的两个活动都已完成。

这就允许不同分支的活动并行进行。

这也是 AOE 网络与工程进度分析联系最紧密的地方。

## 关键路径

假设一个工程包含多个活动分支：

- 分支 A 需要 10 天。
- 分支 B 需要 15 天。
- 分支 C 需要 8 天。
  如果三个分支可以并行执行，那么整个工程不需要：
  \[
  10+15+8=33\text{ 天}
  \]

而只需要等待最长的那个分支完成：
\[
\max(10,15,8)=15\text{ 天}
\]

所以：

AOE 网络中，从源点到汇点的最长路径，就是关键路径（Critical Path）。

关键路径的长度，就是整个工程能够完成的最短时间。
\[
\boxed{\text{工程最短完成时间}=\text{关键路径长度}}
\]

这里非常容易混淆：

- 最短路径：寻找权值总和最小的路径。
- 关键路径：寻找权值总和最大的路径。

## 关键路径的算法流程

关键路径计算流程
第一阶段：正向计算 Ve

按照拓扑顺序，从源点开始，计算所有事件的最早发生时间。
\[
Ve(i)=\max(Ve(j)+dur(j,i))
\]

第二阶段：反向计算 Vl

按照逆拓扑顺序，从汇点开始，计算所有事件的最迟发生时间。
\[
Vl(i)=\min(Vl(j)-dur(i,j))
\]

第三阶段：判断关键活动

遍历所有活动，计算：
\[
e(k)=Ve(i)
\]

\[
l(k)=Vl(j)-dur(i,j)
\]

若 \(e(k)=l(k)\)，则该活动为关键活动。

正向遍历：前面的活动完成之后，计算事件最早何时发生。
反向遍历：为了保证最终工期不延误，计算事件最迟何时发生。
整个算法在邻接表下的时间复杂度为：
\[
\boxed{O(n+e)}
\]

其中 n 是事件数量，e 是活动数量。

## AOV 与 AOE 的对比和联系

| 比较维度 | AOV 网络 | AOE 网络 |
| --- | --- | --- |
| 顶点表示 | 活动 | 事件 |
| 边表示 | 优先关系 | 活动 |
| 边的权值 | 通常不考虑 | 活动持续时间 |
| 图的要求 | 有向无环图 | 带权有向无环图 |
| 解决的问题 | 如何安排任务顺序 | 工程最短需要多久 |
| 核心算法 | 拓扑排序 | 关键路径 |
| 辅助信息 | 顶点入度 | `Ve`、`Vl`、`e`、`l` |

两个关键联系：

1. 拓扑排序不仅仅是排列顶点，它还可以作为关键路径算法的基础，因为 Ve 和 Vl 的计算都依赖拓扑顺序。
2. 关键路径并不是简单地寻找某条最长路径，而是通过事件最早、最迟时间，进一步判断哪些活动真正影响工程总工期。

例如 A 到 B、C 的活动各需 3、2 天，B 到 D 需 4 天，C 到 D 需 3 天。正向计算 \(Ve(D)=\max(3+4,2+3)=7\)，逆向得到 \(Vl(B)=3,Vl(C)=4\)。所以 A 到 C 最早第 0 天开始，最迟第 2 天开始，时间余量为 2 天。关键路径是 A、B、D。若存在多条关键路径，只缩短其中一条独有的活动，工期可能不变。

## 从拓扑序列计算每一项活动的时间余量

不能假设编号小的事件一定先发生。下面先求一次拓扑序列，再按这个序列正向求 ve，反向求 vl。每条边保存终点和非负工期，编号从 0 开始。若有多个终点，按所有终点都完成时工程才结束处理，相当于用工期为 0 的边接到一个公共汇点。

```C++
struct Activity{
    int u,v;
    long long early,late;
};
bool CriticalPath(const vector<vector<pair<int,int>>>& g,
                  vector<Activity>& result,long long& duration){
    result.clear(); duration=0;
    int n=g.size();
    if(!n) return false;
    vector<int> indegree(n),order;
    vector<long long> ve(n,0);
    for(auto& row:g)
        for(auto [v,w]:row){
            if(v<0 || v>=n || w<0) return false;
            ++indegree[v];
        }
    queue<int> q;
    for(int i=0;i<n;i++) if(!indegree[i]) q.push(i);
    while(!q.empty()){
        int u=q.front(); q.pop();
        order.push_back(u);
        for(auto [v,w]:g[u]){
            ve[v]=max(ve[v],ve[u]+w);
            if(--indegree[v]==0) q.push(v);
        }
    }
    if(int(order.size())!=n) return false;
    duration=*max_element(ve.begin(),ve.end());
    vector<long long> vl(n,duration);
    for(int i=n-1;i>=0;i--){
        int u=order[i];
        for(auto [v,w]:g[u]) vl[u]=min(vl[u],vl[v]-w);
    }
    for(int u:order)
        for(auto [v,w]:g[u]) result.push_back({u,v,ve[u],vl[v]-w});
    return true;
}
```

上面四个事件的例子，按 A、B、C、D 排列，ve 为 (0,3,2,7)，vl 为 (0,3,4,7)。把每条活动的起点最早时间和终点最迟时间代入：

| 活动 | 工期 | early | late | 余量 |
| --- | --- | --- | --- | --- |
| AB | 3 | 0 | 0 | 0 |
| AC | 2 | 0 | 2 | 2 |
| BD | 4 | 3 | 3 | 0 |
| CD | 3 | 2 | 4 | 2 |

只有 AB、BD 的 early 和 late 相等。若图有环，拓扑排序无法输出全部事件，函数直接报告失败。除输出每项活动所用的空间外，辅助空间为 \(O(n)\)。
