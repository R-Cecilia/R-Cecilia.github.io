---
title: 图的遍历
description: 从图中某一顶点出发，访问图中其余顶点，且使每个顶点仅被访问一次，就叫作图的遍历。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-15T20:34:45+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
aliases: ["/notes/数据结构与算法设计/graph/03_图的遍历/"]
---
# 图的遍历

从图中某一顶点出发，访问图中其余顶点，且使每个顶点仅被访问一次，就叫作图的遍历。

## 1 深度优先搜索 DFS

DFS（Depth First Search）的特点是：

以下使用[图的存储](/notes/data-structures/graph/storage/)中的 ALGraph、ArcNode 和 MAXN。初始化后先填好各顶点的 data，再添加边。

沿着一条路径尽可能深入，直到无法继续，然后回退，寻找其他尚未访问的邻接点。

```C++
bool visited[MAXN];

void dfs(ALGraph& G,int v){
    //访问当前节点
    cout<<G.vertices[v].data<<" ";
    visited[v]=true;

    //遍历当前顶点的邻接链表
    ArcNode* p=G.vertices[v].firstarc;

    while(p != nullptr){
        int w =p -> adjvex;

        if(!visited[w]){
            dfs(G,w);
        }

        p = p -> nextarc;
    }
}
```

一个问题：如果图不是连通图？又该怎么办？
我们需要为之前的算法嵌套一层循环

```C++
void DFSTraverse(ALGraph& G) {

    // 初始化访问标记
    for (int v = 0; v < G.vexnum; v++)
        visited[v] = false;

    // 遍历所有顶点
    for (int v = 0; v < G.vexnum; v++) {
        if (!visited[v]) {
            dfs(G, v);
        }
    }
}
```

外层循环：确保所有顶点都有机会成为起始点。
内层 DFS：负责访问当前起始点能够到达的所有顶点。

## 2 广度优先搜索 BFS

核心思想：先访问当前顶点的所有邻接点，再依次访问这些邻接点的邻接点。

使用队列来处理BFS：
队列具有先进先出的特性，它恰好满足 BFS 的需求：

- 先发现的顶点，先处理。
- 后发现的顶点，后处理。

```C++
void bfs(ALGraph& G,int v){
    queue<int> Q;

    //访问起始顶点
    cout<<G.vertices[v].data<<" ";
    visited[v]=true;
    Q.push(v);

    while(!Q.empty()){

        //取出队首元素
        int u = Q.front();
        Q.pop();

        //遍历u的所有邻接点
        ArcNode* p = G.vertices[u].firstarc;

        while(p != nullptr){
            int w = p -> adjvex;

            if(!visited[w]){
                 cout << G.vertices[w].data << " ";
                visited[w] = true;

                Q.push(w);
            }

            p = p -> nextarc;
        }
    }
}

//同样地，对于非连通图，单个顶点无法遍历所有图顶点，此时需要一个外层循环来保证遍历的全面性
void BFSTraverse(ALGraph& G) {

    for (int v = 0; v < G.vexnum; v++)
        visited[v] = false;

    for (int v = 0; v < G.vexnum; v++) {
        if (!visited[v]) {
            bfs(G, v);
        }
    }
}
```

注意：代码在节点入队的时候就标记为已访问，原因是后续在该节点出队以前，可能有其他点与该点邻接，此时如果该点标记为未访问，则会导致该点被重复访问，发生重复入队。虽然重复入队不至于导致死循环，但对程序的性能有影响，所以需要避免发生这种情况。

## DFS 和 BFS 的复杂度分析

假设：

- 图中有 \(n\) 个顶点。
- 图中有 \(e\) 条边。

使用邻接表时，每个顶点都会被访问一次，因此：
\[
O(n)
\]

此外，每个顶点的邻接链表也需要扫描。
对于无向图，每条边在邻接表中存储两次，因此总共有 \(2e\) 个边结点。

对于有向图，每条弧存储一次，共有 \(e\) 个边结点。

因此，扫描所有边的总时间为：
\[
O(e)
\]

最终：
DFS 和 BFS 在邻接表下的时间复杂度都是：
\[
\boxed{O(n+e)}
\]

使用邻接矩阵时：
邻接矩阵中，每个顶点对应一整行。

当访问某个顶点时，需要扫描这一行的全部 \(n\) 个元素，才能找到它的所有邻接点。

一共有 \(n\) 个顶点：
\[
T(n)=n\times O(n)
\]

因此：
\[
\boxed{T(n)=O(n^2)}
\]

补充空间复杂度：
算法 主要辅助空间
DFS visited[] + 递归调用栈
BFS visited[] + 队列

最坏情况下，两者的辅助空间都可以达到：
\[
O(n)
\]

补充一个与实际算法题相关的知识点：

在无权图中，如果需要寻找从起点到其他顶点的最少边数路径，通常使用 BFS。

因为 BFS 按照距离起点的层数逐层搜索，第一次到达某个顶点时，就已经得到了最少边数的路径。

## 补充：遍历生成树

当 DFS 或 BFS 首次访问一个新顶点时，一定是通过某条边从已经访问过的顶点到达它的。

我们把这些用于首次发现新顶点的边全部保留下来，就可以形成一棵树。

这棵树称为遍历生成树。

- DFS 得到的叫深度优先生成树。
- BFS 得到的叫广度优先生成树。
  对于连通图：
  \[
  \boxed{\text{生成树的边数}=n-1}
  \]

对于非连通图，则会得到生成森林。

注意，遍历生成树不一定是最小生成树。

## 同一张图的 DFS 和 BFS

后面几篇图算法都用下面这张无向带权图。两种遍历暂时忽略权值，约定从 B 出发，每个顶点按字母升序检查邻接点。

```text
边       AB  AC  BC  BD  CD  CE  DE  DF  EF
权值      4   2   1   5   8  10   2   6   3
```

DFS 先从 B 访问 A，再从 A 到 C。C 的邻接点 A、B 都已经访问过，接着走 D、E、F。得到序列 **B A C D E F**，树边为 BA、AC、CD、DE、EF。

BFS 在入队时标记。队首写在左边。

| 刚出队 | 本次发现 | 操作后的队列 |
| --- | --- | --- |
| 初始 | B | B |
| B | A、C、D | A C D |
| A | 无 | C D |
| C | E | D E |
| D | F | E F |
| E | 无 | F |
| F | 无 | 空 |

BFS 序列也是 **B A C D E F**，树边却是 BA、BC、BD、CE、DF。访问顺序相同并不能推出生成树相同。若改从 A 出发，DFS 依次走 A、B、C、D、E、F；BFS 从 A 先发现 B、C，再由 B 发现 D，由 C 发现 E。若从 E 出发，DFS 为 **E C A B D F**，BFS 为 **E C D F A B**，两种次序的区别就更明显。
