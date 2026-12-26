---
title: n 皇后问题
description: 用列号表示每行皇后的位置，逐行排除同列和对角线冲突。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# n 皇后问题

## 1 怎样表示一个解？

在 \(n\times n\) 的棋盘上放 n 个皇后，任意两个都不能在同一行、同一列或同一条斜线上。

每行恰好放一个，所以只需要记录第 i 行的列号 \(x_i\)。对于已经放好的第 j 行，要满足
\[
x_i\ne x_j,\qquad \lvert x_i-x_j\rvert\ne\lvert i-j\rvert
\]

为什么要比较两个差的绝对值？沿斜线每向下走一行，列号也恰好向左或向右移动一格。

## 2 四皇后

先试第一行第 1 列，第二行可以放在第 3 或第 4 列。若放第 3 列，第三行找不到位置。若放第 4 列，第三行只能放第 2 列，第四行又无处可放。于是回到第一行，改试第 2 列。

```text
. Q . .      . . Q .
. . . Q      Q . . .
Q . . .      . . . Q
. . Q .      . Q . .
```

两个解分别是 \((2,4,1,3)\) 和 \((3,1,4,2)\)。

## 3 代码实现

同一条斜线上的行列之差或行列之和相等。用三个数组记录列和两个方向的斜线是否已经占用，可以把一次冲突判断降为 \(O(1)\)。

```C++
long long Queens(int n){
    vector<int> x(n),col(n),diff(2*n),sum(2*n);
    long long ans=0;
    auto dfs=[&](auto&& self,int i)->void{
        if(i==n){ ++ans; return; }
        for(int j=0;j<n;j++){
            int a=i-j+n-1,b=i+j;
            if(col[j] || diff[a] || sum[b]) continue;
            x[i]=j+1;
            col[j]=diff[a]=sum[b]=1;
            self(self,i+1);
            col[j]=diff[a]=sum[b]=0;
        }
    };
    dfs(dfs,0);
    return ans;
}
```

代码的行列从 0 开始，差值加 \(n-1\) 防止下标为负。需要输出方案时，在 `i==n` 处输出 x。只考虑列互异就至多有 \(n!\) 个完整排列，逐层扫描 n 列的时间上界为 \(O(n\cdot n!)\)，辅助空间为 \(O(n)\)。
