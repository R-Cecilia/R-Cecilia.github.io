---
title: 图的基本操作
description: 用邻接表实现顶点定位、取值、赋值、邻接点查询、增删顶点和边及销毁。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:48:22+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 图的基本操作

## 1 图中有两套编号

给定一条边 A 到 C，输入的是顶点名，边结点里保存的却是数组下标。若顶点表为 A、B、C、D，C 对应下标 2。删去 B 后，C 就变成了下标 1。这也是删顶点比删边麻烦的地方。

下面用一个带权简单图练习。为了把代码放在一起运行，用 vector 存每个顶点的邻接表，每条记录仍然只存邻接点下标和权值。顶点名唯一，不允许自环和重边。无向边存两条记录，边数只加 1。

```C++
struct Arc{ int to,w; };
struct Graph{
    bool directed=false;
    int edges=0;
    vector<char> name;
    vector<vector<Arc>> adj;
};
void InitGraph(Graph& g,bool directed){
    g=Graph{};
    g.directed=directed;
}
int LocateVex(const Graph& g,char v){
    for(int i=0;i<int(g.name.size());i++)
        if(g.name[i]==v) return i;
    return -1;
}
bool Valid(const Graph& g,int i){
    return i>=0 && i<int(g.name.size());
}
bool GetVex(const Graph& g,int i,char& v){
    if(!Valid(g,i)) return false;
    v=g.name[i];
    return true;
}
bool PutVex(Graph& g,int i,char v){
    if(!Valid(g,i)) return false;
    int j=LocateVex(g,v);
    if(j!=-1 && j!=i) return false;
    g.name[i]=v;
    return true;
}
bool InsertVex(Graph& g,char v){
    if(LocateVex(g,v)!=-1) return false;
    g.name.push_back(v);
    g.adj.emplace_back();
    return true;
}
```

`Graph g; InitGraph(g,false);` 建立空的无向图。依次插入 A、B、C 后，`LocateVex(g,'C')` 返回 2。`PutVex(g,2,'D')` 只修改顶点名，其他边记录中的 2 不变。若改成已有的 A，则返回失败。

## 2 第一个邻接点和下一个邻接点

```C++
int FirstAdjVex(const Graph& g,int u){
    if(!Valid(g,u) || g.adj[u].empty()) return -1;
    return g.adj[u].front().to;
}
int NextAdjVex(const Graph& g,int u,int v){
    if(!Valid(g,u)) return -1;
    const auto& row=g.adj[u];
    for(size_t k=0;k<row.size();k++)
        if(row[k].to==v)
            return k+1<row.size()?row[k+1].to:-1;
    return -1;
}
void PrintAdjacent(const Graph& g,int u){
    for(int v=FirstAdjVex(g,u);v!=-1;v=NextAdjVex(g,u,v))
        cout<<g.name[v]<<" ";
}
```

假设 A 的邻接表是 C、B、D，First 得到 C 的下标，Next(A,C) 得到 B 的下标。最后一个邻接点没有后继，孤立顶点没有第一个邻接点，都用 -1 表示。

这里传给 Next 的是顶点下标，每次都得从表头重新找它。度为 d 时，这样打印整张边表最坏需要 \(O(d^2)\)。真正遍历图时可以保留当前位置，直接用 `for(auto e:g.adj[u])`，一次扫完只要 \(O(d)\)。

## 3 插入边和删除边

```C++
int FindArc(const Graph& g,int u,int v){
    if(!Valid(g,u) || !Valid(g,v)) return -1;
    for(int k=0;k<int(g.adj[u].size());k++)
        if(g.adj[u][k].to==v) return k;
    return -1;
}
bool InsertArc(Graph& g,int u,int v,int w=1){
    if(!Valid(g,u) || !Valid(g,v) || u==v) return false;
    if(FindArc(g,u,v)!=-1) return false;
    g.adj[u].push_back({v,w});
    if(!g.directed) g.adj[v].push_back({u,w});
    ++g.edges;
    return true;
}
bool DeleteArc(Graph& g,int u,int v){
    int i=FindArc(g,u,v);
    if(i==-1) return false;
    if(!g.directed){
        int j=FindArc(g,v,u);
        if(j==-1) return false;
        g.adj[v].erase(g.adj[v].begin()+j);
    }
    g.adj[u].erase(g.adj[u].begin()+i);
    --g.edges;
    return true;
}
```

有向图里 A 到 B 和 B 到 A 是两条不同的弧。删除 A 到 B 不影响反向弧。无向图里两条记录代表同一条边，少删除其中一个就会出现从 A 看不到 B、从 B 却还能找到 A 的情况。权值为 0 的边也存在，不能用权值是否为 0 判断有无边。

## 4 删除顶点

删去下标为 k 的顶点要处理三件事。先移走它的出边表，再清除其他表中终点为 k 的记录，最后把原来大于 k 的下标全部减 1。

```C++
bool DeleteVex(Graph& g,int k){
    if(!Valid(g,k)) return false;
    g.name.erase(g.name.begin()+k);
    g.adj.erase(g.adj.begin()+k);
    int records=0;
    for(auto& row:g.adj){
        int j=0;
        for(Arc e:row){
            if(e.to==k) continue;
            if(e.to>k) --e.to;
            row[j++]=e;
        }
        row.resize(j);
        records+=j;
    }
    g.edges=g.directed?records:records/2;
    return true;
}
void DestroyGraph(Graph& g){ g=Graph{}; }
```

j 指向下一个保留位置，它永远不会跑到正在读取的记录前面。每行只扫描一次，比找到一项就从 vector 中间删除一次更方便。删除后，调用方保存的旧下标也可能失效，要重新定位。

## 5 连续操作举例

初始顶点表为 A、B、C、D，按顺序插入无向边 AB、AC、BC、CD。

```text
原邻接表           删除 B 后
0 A → 1,2         0 A → 1
1 B → 0,2         1 C → 0,2
2 C → 0,1,3       2 D → 1
3 D → 2
```

AB 和 BC 同时消失，剩下 AC、CD。虽然 C 的下标变成 1，原来的 AC 仍然指向 C。再执行 `DeleteArc(g,0,1)`，只剩 CD，A 成为孤立顶点。销毁后顶点表和所有边表一起释放。

| 操作 | 邻接表 | 邻接矩阵 |
| --- | --- | --- |
| 按下标取值 | \(O(1)\) | \(O(1)\) |
| 按名字定位、改名查重 | \(O(n)\) | \(O(n)\) |
| 判断 u 到 v 有无边 | \(O(d_u+1)\) | \(O(1)\) |
| 枚举 u 的邻接点 | 顺序扫描 \(O(d_u+1)\) | \(O(n)\) |
| 未保存边数时统计所有边 | \(O(n+e)\) | \(O(n^2)\) |
| 删除顶点并保持下标连续 | \(O(n+e)\) | \(O(n^2)\) |

有向图的 \(d_u\) 指出度。本例插边前要查重，删除无向边还要查另一张边表，最坏需要 \(O(d_u+d_v+1)\)。邻接矩阵删顶点则要同时删除相应的行和列。图的深度优先和广度优先遍历见[图的遍历](/notes/data-structures/graph/traversal/)。
