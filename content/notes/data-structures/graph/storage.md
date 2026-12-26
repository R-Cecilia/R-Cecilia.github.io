---
title: 图的存储结构
description: 本部分主要讲解通过数组形式和链表形式的邻接矩阵和邻接表来存储的两种方式。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-15T20:34:37+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
aliases: ["/notes/数据结构与算法设计/graph/02_图的存储结构/"]
---
# 图的存储结构

本部分主要讲解通过数组形式和链表形式的邻接矩阵和邻接表来存储的两种方式。

## 1 邻接矩阵（Adjacency Matrix）

### 1.1 基本内容

核心思想：使用一个二维数组记录任意两个顶点之间是否存在边。
我们建立一个二维数组 \(A\)，其中：
\[
A[i][j]=
\begin{cases}
1 & (V_i,V_j)\in E\\
0 & \text{otherwise}
\end{cases}
\]

也就是说：

- 如果顶点 \(V_i\) 和 \(V_j\) 之间有边，就记录 1。
- 如果没有边，就记录 0。

因此：**无向图的邻接矩阵一定关于主对角线对称，但有向图不一定对称**

### 1.2 使用邻接矩阵计算度

对于无向图：
\[
Degree(V_i)=\sum_{j=0}^{n-1}A[i][j]
\]

也就是直接统计第 i 行中 1 的数量。

对于有向图：
\[
OD(V_i)=\sum_{j=0}^{n-1}A[i][j]
\]

\[
ID(V_i)=\sum_{j=0}^{n-1}A[j][i]
\]

注意：

- 第 i 行统计出度。
- 第 i 列统计入度。

### 1.3 带权图的邻接矩阵

\[
A[i][j]=
\begin{cases}
w_{ij} & \text{存在边}\\
\infty & \text{不存在边}
\end{cases}
\]

这里为什么使用无穷大，而不是 0？

因为在带权图中，0 也可能是一个合法的边权值。我们需要区分：

- 两个顶点之间存在一条权值为 0 的边。
- 两个顶点之间根本没有边。
  所以使用 \(\infty\) 表示不存在边。

### 1.4 邻接矩阵的建立

```C++
const int MAXN = 100;

struct MGraph {
    int vexnum;                  // 顶点数量
    int arcnum;                  // 边的数量
    int arcs[MAXN][MAXN];        // 邻接矩阵
};

// 初始化邻接矩阵
for(int i=0;i<G.vexnum;i++){
    for(int j=0;j<G.vexnum;j++){
        G.arcs[i][j]=0;
    }
}

// 添加一条无向边
G.arcs[u][v]=1;
G.arcs[v][u]=1;
```

复杂度分析：
空间复杂度：由于需要一个\(n\times n\) 的二维数组，因此：
\[
\boxed{Space=O(n^2)}
\]

一些操作的时间复杂度分析：
操作 时间复杂度
判断两个顶点是否有边 \(O(1)\)
寻找某个顶点的所有邻接点 \(O(n)\)
计算某个顶点的度 \(O(n)\)

### 1.5 邻接矩阵的适用场景

邻接矩阵最大的特点是：空间占用较大，但是查询两个顶点之间是否存在边非常方便。

因此：

- 稠密图：边比较多，邻接矩阵通常比较合适。
- 稀疏图：边比较少，邻接矩阵会浪费大量空间。

## 2 邻接表（Adjacency List）

邻接表的核心思想：
为每一个顶点建立一个链表，链表中存放与该顶点相连接的其他顶点

### 2.1 邻接表的存储结构

邻接表主要包含两种节点：

1. 头结点（Head Node）：代表图中的顶点。
2. 边结点（Arc Node）：代表与该顶点关联的一条边或弧。

```C++
/*
一个重要的设计：边结点中的 adjvex 保存的是顶点在顶点数组中的下标，而不是直接保存顶点的信息。
因为图中的顶点信息可以是字符、字符串，甚至其他复杂对象，但是使用数组下标可以统一处理，方便后续算法操作。*/
struct ArcNode {
    int adjvex;
    ArcNode* nextarc;
    int info;
};

struct VNode {
    VertexType data;
    ArcNode* firstarc;
};

struct ALGraph {
    VNode vertices[MAXN];
    int vexnum;
    int arcnum;
};
```

vertices本质是顺序表＋链表的组合结构

### 2.2 无向图和有向图的邻接表

对于无向边：同一条无向边在邻接表中需要存储两次
对于有向边：有向边只需要存储一次

有向图的入度问题：
在有向图的邻接表中：

一个顶点的邻接链表记录的是从这个顶点出发的所有弧。

所以：
\[
\boxed{出度=\text{该顶点邻接链表的节点数量}}
\]

而对于入度：想要知道某一个节点的入度，就必须要扫描其他节点的领接链表。
一种解决办法：逆邻接表（Inverse Adjacency List），普通邻接表：记录从当前顶点出发的弧；逆邻接表：记录指向当前顶点的弧。

### 2.3 邻接表的 C++ 实现

```C++
//初始化顶点数组
void InitGraph(ALGraph& G, int n) {
    G.vexnum = n;
    G.arcnum = 0;

    for (int i = 0; i < n; i++) {
        G.vertices[i].firstarc = nullptr;
    }
}

//添加一条有向边
void AddArc(ALGraph& G, int u, int v, int w) {
    ArcNode* p = new ArcNode;

    p->adjvex = v;
    p->info = w;

    //头插法：不需要遍历链表寻找尾节点，插入操作只需要修改两个指针，时间复杂度O(1)
    p->nextarc = G.vertices[u].firstarc;
    G.vertices[u].firstarc = p;

    G.arcnum++;
}
//添加无向边就调用两次即可

//遍历某个顶点的所有邻接点
void VisitAdjacent(ALGraph& G, int u) {
    ArcNode* p = G.vertices[u].firstarc;

    while (p != nullptr) {
        int v = p->adjvex;

        cout << G.vertices[v].data << " ";

        p = p->nextarc;
    }
}
```

## 3 两种存储方式的对比分析

邻接矩阵适用于稠密图，邻接表适用于稀疏图。
邻接矩阵是唯一的，邻接表不唯一。
邻接表更适合图的遍历算法。

## 4 建图时为什么有两种复杂度？

图的基本操作包括定位顶点、读写顶点值、增删顶点和边、取第一个及下一个邻接点、遍历和销毁。删顶点时还要删除与它关联的所有边。无向图使用邻接表时，一条边对应两处记录，要一起修改。

若输入已经是顶点下标，初始化 n 个表头，头插 e 条边，建邻接表只需 \(O(n+e)\)。若读入的是顶点名称，每条边都要调用两次 `LocateVex` 线性扫描顶点表，最坏要 \(O(n+ne)\)。头插还会让同一顶点的邻接点次序和输入次序相反，手算 DFS、BFS 时要先确定访问顺序。
