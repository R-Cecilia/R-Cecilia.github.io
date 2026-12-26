---
title: 稀疏矩阵的快速转置
description: 用三元组、列计数和起始位置恢复转置后的行序。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/data-structures/graph/storage/"]
---
# 稀疏矩阵的快速转置

## 1 三元组顺序表

矩阵有 m 行 n 列，只有 t 个非零元，密度为 \(t/(mn)\)。当非零元很少且位置没有固定规律时，可以只记录非零元的行号、列号和值，另外保存行数、列数和非零元个数。

\[
A=\begin{pmatrix}0&5&0&2\\3&0&0&0\\0&7&0&0\end{pmatrix}
\]

用从 0 开始的下标，按行优先得到：

```text
A   (0,1,5) (0,3,2) (1,0,3) (2,1,7)
Aᵀ  (0,1,3) (1,0,5) (1,2,7) (3,0,2)
```

为什么不能直接交换每一项的行列号？交换后得到的行号依次是 1、3、0、1，已经不按行排列了。

## 2 普通转置

先交换矩阵的行列数，再从第 0 列开始，每处理一列都从头扫一遍三元组表，碰到列号相同的就交换行列号追加到结果中。共扫描 n 趟，时间复杂度为 \(O(nt)\)（非空表）。

## 3 快速转置

原矩阵第 j 列就是新矩阵第 j 行。只要知道前面有几个非零元，就知道这一行从哪里开始存。

| 列号 j | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| 非零元个数 num | 1 | 2 | 0 | 1 |
| 起始位置 cpot | 0 | 1 | 3 | 3 |

\[
cpot[0]=0,\quad cpot[j]=cpot[j-1]+num[j-1]
\]

```C++
struct Triple{ int i,j,value; };
struct Matrix{
    int rows,cols;
    vector<Triple> data;
};

Matrix FastTranspose(const Matrix& a){
    Matrix b{a.cols,a.rows,{}};
    b.data.resize(a.data.size());
    vector<int> num(a.cols),cpot(a.cols);
    for(auto x:a.data) num[x.j]++;
    for(int j=1;j<a.cols;j++)
        cpot[j]=cpot[j-1]+num[j-1];
    for(auto x:a.data){
        int k=cpot[x.j]++;
        b.data[k]={x.j,x.i,x.value};
    }
    return b;
}
```

例如 5 先放到下标 1，随后 `cpot[1]` 变为 2，7 就写在它后面。原表按行扫描，同一列中的行号递增，所以转置后同一行中的列号也是递增的。

两次扫描三元组，另外按列计数和求起点，总时间 \(O(n+t)\)，除结果外辅助空间 \(O(n)\)。即使某一列全为 0，也要为这一列计算起点。
