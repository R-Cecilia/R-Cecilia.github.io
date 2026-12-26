---
title: 最大团问题
description: 用子集树枚举顶点，区分极大团、最大团和并列最优解。
keywords: []
weight: 6
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/data-structures/graph/terms/"]
---
# 最大团问题

## 1 极大和最大

无向图的一组顶点两两相邻，它们诱导出一个完全子图。若无法再加进任何一个顶点使它仍然完全，就得到一个极大团。顶点个数最多的叫最大团。

例如边集为 \(\{AB,AC,BC,CD\}\)，\(\{C,D\}\) 已经不能增加顶点，是极大团。但 \(\{A,B,C\}\) 有 3 个顶点，才是最大团。

## 2 剪枝条件

按编号决定每个顶点选还是不选。设 cn 是已经选中的顶点数，best 是目前找到的最大团大小。

- 选第 i 个顶点之前，检查它和**所有**已选顶点是否相邻。只和上一个相邻，只能保证连成一条路。
- 放弃第 i 个顶点后，假设剩下的 rn 个顶点全能选，最多也只有 \(cn+rn\) 个。若 \(cn+rn\le best\)，就不必继续。

```C++
vector<int> MaxClique(const vector<vector<int>>& a){
    int n=a.size();
    vector<int> cur,best;
    auto dfs=[&](auto&& self,int i)->void{
        if(i==n){
            if(cur.size()>best.size()) best=cur;
            return;
        }
        bool ok=true;
        for(int v:cur)
            if(!a[i][v]){ ok=false; break; }
        if(ok){
            cur.push_back(i);
            self(self,i+1);
            cur.pop_back();
        }
        if(cur.size()+(n-i-1)>best.size())
            self(self,i+1);
    };
    dfs(dfs,0);
    return best;
}
```

代码下标从 0 开始，放弃 i 后还剩 \(n-i-1\) 个顶点。检查选入条件最多花 \(O(n)\)，判断上界只需 \(O(1)\)。最坏时间为 \(O(n2^n)\)，额外空间为 \(O(n)\)。

## 3 为什么有的最大团没输出？

假设已经找到一个大小为 3 的团，另一支最多也能选 3 个。严格大于的条件会直接跳过这一支。如果要找出全部最大团，就要把搜索条件改为大于等于。到叶子时若发现更大的解，清空旧答案并记录；若大小相同，就追加到答案中。
