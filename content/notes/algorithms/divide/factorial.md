---
title: 递归求阶乘
description: 阶乘的边界条件和递归方程。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-15T21:46:28+08:00'
lastmod: '2026-12-15T21:46:28+08:00'
---
# 递归求阶乘

非负整数的阶乘满足 0! = 1，n > 0 时，n! = n × (n − 1)!。每次递归把参数减一，直到抵达 0。

```C++
//计算 n 的阶乘
int factorial(int n){
    if(n==0)
        return 1;

    return n*factorial(n-1);
}

```

递归不是简单地让函数不断调用自己，而是每次调用都应该让问题规模逐渐缩小，最终能够到达边界条件。

如果没有边界条件，或者问题规模没有缩小，就可能出现无限递归，最终导致栈溢出。
