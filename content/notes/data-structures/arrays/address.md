---
title: 数组的顺序表示和矩阵压缩
description: 由行优先和列优先推导多维数组及特殊矩阵的下标。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 数组的顺序表示和矩阵压缩

## 1 数组

二维数组可以看成每个元素都是一维数组的线性表。每个元素在行、列两个方向上分别受到线性关系的约束。一般地，d 维数组需要 d 个下标定位。

初始化 `InitArray` 时确定维数和各维长度，`Value` 和 `Assign` 按下标读写，`DestroyArray` 释放空间。通常不在数组中间插入或删除一行。

设首地址为 B，每个元素占 L 字节，一维数组下界为 b，则 \(LOC(a[i])=B+(i-b)L\)。

## 2 行优先和列优先

对于 m 行 n 列的数组，先假设下标从 0 开始。

- 行优先先排完一整行。前面有 i 个完整的行和本行的 j 个元素，地址为 \(B+(in+j)L\)。
- 列优先先排完一整列，地址为 \(B+(jm+i)L\)。

例如 `int a[3][4]` 在 C++ 中按行存放。若每个整数占 4 字节，`a[1][2]` 比首地址大 \((1\times4+2)\times4=24\) 字节。按列存储则相差 28 字节。

推广到 d 维，`base` 记录首地址，`dim` 记录维数，`bounds` 保存各维长度，`constants` 预存每个下标增加 1 要跨过的元素个数。行优先时：
\[
c_d=1,\quad c_i=bounds[i+1]c_{i+1}
\]
\[
LOC=B+L\sum_{i=1}^d (j_i-l_i)c_i
\]
其中 \(l_i\) 是该维下界，\(j_i\) 是实际下标。先逐维检查范围，再计算偏移量。维数固定时取值时间为 \(O(1)\)。

## 3 特殊矩阵的压缩存储

下面按课件的约定，**矩阵行列从 1 开始，压缩数组下标 k 从 0 开始**。

对称矩阵满足 \(a_{ij}=a_{ji}\)，只存含主对角线的下三角，一共 \(n(n+1)/2\) 个元素。第 i 行前面有 \(1+2+\cdots+(i-1)\) 个元素，所以
\[
k=\begin{cases}
i(i-1)/2+j-1,&i\ge j\\
j(j-1)/2+i-1,&i<j
\end{cases}
\]
例如 \(a_{24}\) 就去找 \(a_{42}\)，下标为 7。

三角矩阵另一侧全是同一个常数 c，只需另存一次 c，不能交换下标取对称元。

| 保留区域 | 存储次序 | k |
| --- | --- | --- |
| 下三角 | 按行 | \(i(i-1)/2+j-1\) |
| 上三角 | 按行 | \((2n-i)(i-1)/2+j-1\) |
| 上三角 | 按列 | \(j(j-1)/2+i-1\) |

对角矩阵只需存主对角线。若非零元还可以出现在紧邻的两条对角线上，就是三对角矩阵。带内满足 \(\lvert i-j\rvert\le1\)，按行存储共 \(3n-2\) 个位置，\(k=2i+j-3\)。带外直接返回 0。

## 4 多维数组的初始化、取值、赋值和销毁

C 和 Pascal 在课件中采用行优先，Fortran 采用列优先。下面把每一维的下界固定为 0，用一维数组实现行优先的多维数组。

```C++
struct Array{
    vector<int> base;
    vector<size_t> bounds,constants;
};
bool InitArray(Array& a,const vector<int>& shape){
    if(shape.empty() || shape.size()>8) return false;
    Array b;
    b.bounds.assign(shape.begin(),shape.end());
    b.constants.resize(shape.size());
    size_t total=1;
    for(int i=int(shape.size())-1;i>=0;i--){
        if(shape[i]<=0 || total>b.base.max_size()/shape[i])
            return false;
        b.constants[i]=total;
        total*=shape[i];
    }
    b.base.resize(total);
    a=move(b);
    return true;
}
bool Locate(const Array& a,const vector<int>& index,size_t& k){
    if(index.empty() || index.size()!=a.bounds.size()) return false;
    k=0;
    for(size_t i=0;i<index.size();i++){
        if(index[i]<0 || size_t(index[i])>=a.bounds[i]) return false;
        k+=index[i]*a.constants[i];
    }
    return true;
}
bool Value(const Array& a,int& e,const vector<int>& index){
    size_t k;
    if(!Locate(a,index,k)) return false;
    e=a.base[k];
    return true;
}
bool Assign(Array& a,int e,const vector<int>& index){
    size_t k;
    if(!Locate(a,index,k)) return false;
    a.base[k]=e;
    return true;
}
void DestroyArray(Array& a){ a=Array{}; }
```

例如 `InitArray(a,{2,3,4})`，从最后一维向前计算，得到常量表 `(12,4,1)`。`Assign(a,86,{1,2,3})` 写入下标 \(1\times12+2\times4+3=23\) 的单元，再用 `Value(a,e,{1,2,3})` 取回 86。

为什么要逐维检查？下标 `(0,3,0)` 算出的偏移量为 12，虽然还在 24 个单元之内，但第二维已经越界，它会误写到 `(1,0,0)`。因此不能只检查最后的偏移量。

这里沿用课件最多 8 维的设置。设维数为 d，元素总数为 N，初始化步长需 \(O(d)\)，为 N 个整数置初值需 \(O(N)\)，一次读写需 \(O(d)\)。销毁时数据区、各维长度和步长表一起释放。
