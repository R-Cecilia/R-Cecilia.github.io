---
title: 斐波那契数列
description: 比较递归、备忘录和自底向上的计算方式。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-15T21:47:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/divide/recursion/"]
---
# 斐波那契数列

## 1 普通递归

下面采用从第 0 项开始、前两项分别为 1 和 1 的编号方式，观察递归中的重复计算。

```C++
//Fibonacci数列
int fibonacci(int n){
    if(n<=1)
        return 1;

    return fibonacci(n-1)+fibonacci(n-2);
}
```

这里需要注意一个问题：
fibonacci(4) 计算时，需要计算 fibonacci(3) 和 fibonacci(2)。
但是计算 fibonacci(3) 的时候，又需要计算一次 fibonacci(2)。
也就是说，fibonacci(2) 被重复计算了。
这就引出了一个重要的问题：
递归虽然能够让程序结构更加清晰，但并不意味着它一定具有较高的运行效率。


接下来的实现采用 F(0) = 0、F(1) = 1 的定义。

```C++
long long fib(int n) {
    if (n <= 1)
        return n;

    return fib(n - 1) + fib(n - 2);
}
```

这个函数非常直观：

- n 为 0 或 1 时，直接返回结果。
- n 大于 1 时，递归计算前两个数之和。
  但是它存在大量重复计算。

时间复杂度：
\[
O(2^n)
\]

递归调用还会产生额外的函数栈开销。

因此，当 n 较大时，效率非常低。

## 2 自顶向下：备忘录方法（Memoization）

核心思想：

第一次计算某个状态时，将结果保存在数组中；以后再次访问这个状态时，直接返回数组中的结果。

```C++
long long fib(int n, vector<long long>& memo) {
    if (n <= 1)
        return n;

    // 如果已经计算过，直接返回
    if (memo[n] != -1)
        return memo[n];

    // 计算并保存结果
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo);

    return memo[n];
}
```

时间复杂度：O（n）

## 3 自底向上：动态规划方法

```C++
long long fib(int n) {
    if (n <= 1)
        return n;

    vector<long long> dp(n + 1);

    dp[0] = 0;
    dp[1] = 1;

    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }

    return dp[n];
}
```

此处用到了DP中的关键内容：DP 数组（状态数组）。

一个完整 DP 状态通常需要明确四件事

1. 状态定义：dp[i] 表示什么？
2. 初始化：最小规模的状态是什么？
3. 状态转移：如何由之前的状态得到当前状态？
4. 遍历顺序：按照什么顺序计算？

如果只求第 n 项，计算下一项只依赖前两项。令 `a=0,b=1`，连续执行 n 次 `long long t=a+b; a=b; b=t;`，最后返回 a。这样时间仍为 \(O(n)\)，辅助空间降为 \(O(1)\)。使用固定宽度整数时要注意中间结果也可能溢出。
