---
title: 旅行售货员问题
description: 固定起点，在排列树上搜索最短的回路。
keywords: []
weight: 5
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/data-structures/graph/storage/"]
---
# 旅行售货员问题

## 1 问题描述

从一个城市出发，其他每个城市恰好访问一次，最后回到起点，要求总路程最短。固定起点可以避免把同一个环换个起点重复搜索，剩下 \(n-1\) 个城市有 \((n-1)!\) 种排列。

例如课件中的路线 \(1\to4\to3\to2\to5\to1\)，长度为 \(4+7+15+5+12=43\)。从 1 到 5 已经走了 31，最后还要加上回到 1 的 12。

## 2 约束和限界

用邻接矩阵保存非负边权，-1 表示无边。x 的前 t 个位置是已经走过的城市，后面是待选城市。

1. 上一个城市到候选城市没有边，不能选。
2. 当前路程加上这条边已经不小于 best，继续走也不会更短。
3. 所有城市都选好后，还要检查最后一个城市能否回到起点。

```C++
pair<long long,vector<int>> TSP(const vector<vector<int>>& a){
    int n=a.size(); // n>=2，城市编号从 0 开始
    vector<int> x(n),ans;
    iota(x.begin(),x.end(),0);
    long long best=LLONG_MAX;
    auto dfs=[&](auto&& self,int t,long long cost)->void{
        if(t==n){
            int back=a[x[n-1]][x[0]];
            if(back>=0 && cost+back<best){
                best=cost+back;
                ans=x;
                ans.push_back(x[0]);
            }
            return;
        }
        for(int i=t;i<n;i++){
            int d=a[x[t-1]][x[i]];
            if(d<0 || cost+d>=best) continue;
            swap(x[t],x[i]);
            self(self,t+1,cost+d);
            swap(x[t],x[i]);
        }
    };
    dfs(dfs,1,0);
    return {ans.empty()?-1:best,ans};
}
```

第一层从 `t=1` 开始，0 号城市始终固定。若找不到回路，返回 -1 和空路径。若允许负权，后面的路程可能让总代价变小，不能直接用当前费用剪枝。

每次判断一条边花 \(O(1)\)，叶子处复制路径要 \(O(n)\)。最坏时间为 \(O(n!)\)，除邻接矩阵外，排列和递归栈需要 \(O(n)\) 空间。
