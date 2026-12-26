---
title: 回溯法求解 0-1 背包
description: 用分数背包估计价值上界，剪去不能改善当前解的分支。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/dp/knapsack/"]
---
# 回溯法求解 0-1 背包

## 1 子集树的两条分支

容量为 7，物品重量为 \((3,5,2,1)\)，价值为 \((9,10,7,4)\)。

按原次序先试装入第 1 件，剩余容量 4，第 2 件装不下，继续装第 3、4 件，得到 \((1,0,1,1)\)，总重量 6，价值 20。

现在已经有了价值 20 的方案，其他分支还需要一个一个试吗？

- 左分支装入物品。若当前重量加上它超过容量，就不再向下搜索。
- 右分支放弃物品。估计后面的物品最多还能带来多少价值，若总价值上界不超过 20，也不用再搜。

## 2 上界函数

临时允许物品切开，按单位重量价值从大到小装，最后一件能装多少就装多少。这样放宽条件后得到的最优值一定不小于原问题的最优值。

例如放弃第 1 件，先装第 4、3 件，价值为 11，剩余容量 4，最多再装第 2 件的 \(4/5\)，总价值上界只有 \(11+8=19\)。这整棵子树都可以剪掉。

## 3 实现

为方便求上界，代码先排序，保留原编号。假设重量为正、价值非负。最后一件的分数价值向上取整，保证整数计算不会低估上界。

```C++
struct Item{ int w,v,id; }; // id 从 0 到 n-1
pair<long long,vector<int>> Knapsack(vector<Item> a,int capacity){
    sort(a.begin(),a.end(),[](Item x,Item y){
        return 1LL*x.v*y.w>1LL*y.v*x.w;
    });
    int n=a.size();
    long long best=0;
    vector<int> x(n),ans(n);
    auto bound=[&](int i,int left,long long value){
        while(i<n && a[i].w<=left){
            left-=a[i].w;
            value+=a[i++].v;
        }
        if(i<n) value+=(1LL*left*a[i].v+a[i].w-1)/a[i].w;
        return value;
    };
    auto dfs=[&](auto&& self,int i,int left,long long value)->void{
        if(i==n){
            if(value>best){ best=value; ans=x; }
            return;
        }
        auto [w,v,id]=a[i];
        if(w<=left){
            x[id]=1;
            self(self,i+1,left-w,value+v);
            x[id]=0;
        }
        if(bound(i+1,left,value)>best)
            self(self,i+1,left,value);
    };
    dfs(dfs,0,capacity,0);
    return {best,ans};
}
```

left 和 value 按值传递，返回时自然恢复，x 则必须手动改回。最多有 \(2^n\) 个叶子，一次上界计算至多扫描 n 件物品，时间上界为 \(O(n2^n)\)，辅助空间为 \(O(n)\)。

同一道题，动态规划用容量和物品编号合并重复状态，回溯靠当前最优值减少搜索。贪心在这里只负责估计上界，最终选取的每件物品仍是完整的。
