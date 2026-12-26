---
title: 串的定义和存储
description: 空串、子串、三种存储方式和串的基本操作。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 串的定义和存储

串（String）是零个或多个字符组成的有限序列。字符个数叫串长。长度为 0 的串是空串，一个空格组成的串长度为 1。两个串相等，要求长度相同，且对应位置上的字符都相同。

主串中任意一段**连续**的字符组成子串。子串第一个字符在主串中的位序就是子串的位置。例如 `abcab` 中 `ab` 出现在第 1 和第 4 个位置，`ac` 只是子序列。

## 1 串的存储

1. 定长顺序存储。可以用 `ch[0]` 记录长度，从 `ch[1]` 开始存字符。连接后超过容量时要约定截断或返回失败。C 风格字符串用 `'\0'` 标记结尾，结束符不计入串长。
2. 堆分配存储。用 `char* ch` 和 `int length` 表示串，按实际长度申请连续空间。空串可以让 ch 为空指针、length 为 0。只靠长度确定边界时不能直接当作 C 字符串输出。
3. 块链存储。每个结点保存一块字符和 next 指针，另外记录头尾指针和总长度。块太小，指针占用比例大；块太大，最后一块可能浪费很多空间。

\[
存储密度=\frac{串值占用的存储位数}{实际分配的存储位数}
\]

## 2 基本操作

串的操作经常一次处理一段字符。以 \(S=\) `abcde`，\(T=\) `XY` 为例，下面各行独立操作，位置从 1 开始。

| 操作 | 含义 | 结果 |
| --- | --- | --- |
| `StrLength(S)` | 求长度 | 5 |
| `SubString(sub,S,2,3)` | 从第 2 位取 3 个字符 | `bcd` |
| `Concat(U,S,T)` | 连接 | `abcdeXY` |
| `StrInsert(S,3,T)` | 在第 3 位前插入 | `abXYcde` |
| `StrDelete(S,2,3)` | 从第 2 位起删除 3 个 | `ae` |
| `Index(S,"cd",1)` | 从第 1 位开始找 | 3 |
| `Replace(S,"bc",T)` | 将匹配的子串换成 T | `aXYde` |

`StrAssign` 从字符序列赋值，`StrCopy` 从已有串复制，堆串要复制内容，避免两个对象重复释放同一块空间。`StrEmpty` 判空，`ClearString` 清空，`DestroyString` 销毁。

字典序比较 `StrCompare` 从左到右找到第一对不同字符，返回它们的差。若较短串已经比较完还没区别，就返回长度差。例如 `ab` 小于 `aba`。

## 3 插入时从哪里搬？

```C++
bool StrInsert(string& s,int pos,string t){
    int n=s.size(),m=t.size();
    if(pos<1 || pos>n+1) return false;
    s.resize(n+m);
    for(int i=n-1;i>=pos-1;i--) s[i+m]=s[i];
    for(int j=0;j<m;j++) s[pos-1+j]=t[j];
    return true;
}
```

这里用 string 管理空间，插入前先扩大串长，再从右往左腾出 m 个位置。取子串和删除时还要检查长度非负，且 `pos-1+len` 不能超过原串长。
