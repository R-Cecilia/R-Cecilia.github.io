---
title: 串的模式匹配和 KMP 算法
description: 从失配位置推导 next 数组，比较普通匹配与改进后的 nextval。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/dp/lcs/"]
---
# 串的模式匹配和 KMP 算法

## 1 朴素模式匹配（BF）

在主串 S 中，从 pos 开始找模式串 P 第一次出现的位置。为了和手算一致，下面两个串都在最前面补一个空格，下标从 1 开始，模式串非空，找不到返回 0。

```C++
int Index(const string& s,const string& p,int pos){
    int i=pos,j=1,n=s.size()-1,m=p.size()-1;
    while(i<=n && j<=m){
        if(s[i]==p[j]){ i++; j++; }
        else{
            i=i-j+2;
            j=1;
        }
    }
    return j>m ? i-m : 0;
}
```

已经匹配了 \(j-1\) 个字符，本趟起点就是 \(i-j+1\)，所以下一趟从 \(i-j+2\) 开始。

例如在 `aaaaaa` 中找 `aaab`，每次都到最后一位才发现不相等。最坏要比较 \((n-m+1)m\) 次。

## 2 为什么主串可以不回退？

```text
S   a b a a b a a b c a c
P   a b a a b c a c
          a b a a b c a c
```

第 6 位失配，前面已经匹配了 `abaab`。它的开头和结尾都是 `ab`，这两个字符不需要再比。保持 i 为 6，让 j 退回 3，接下来比较 `a` 和 `a`，最后得到起点 4。

**next[j] 看的是第 j 位之前的串。** 找出 `P[1..j-1]` 最长的相等真前缀和真后缀，长度记作 k，那么 \(next[j]=k+1\)。没有公共部分时回到 1，特别规定 \(next[1]=0\)，表示主串也该前进一位。

| j | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P | a | b | a | a | b | c | a | c |
| next | 0 | 1 | 1 | 2 | 2 | 3 | 1 | 2 |
| nextval | 0 | 1 | 0 | 2 | 1 | 3 | 0 | 2 |

## 3 求 next 数组

已知 `k=next[j]`。若 `p[j]==p[k]`，相等部分可以再延长一位，否则让 `k=next[k]`，尝试更短的前缀。

```C++
vector<int> GetNext(const string& p,bool improve=false){
    int m=p.size()-1,j=1,k=0;
    vector<int> nxt(m+1);
    while(j<m){
        if(k==0 || p[j]==p[k]){
            ++j; ++k;
            nxt[j]=(improve && p[j]==p[k]) ? nxt[k] : k;
        }else k=nxt[k];
    }
    return nxt;
}

int KMP(const string& s,const string& p,int pos){
    auto nxt=GetNext(p,true);
    int i=pos,j=1,n=s.size()-1,m=p.size()-1;
    while(i<=n && j<=m){
        if(j==0 || s[i]==p[j]){ i++; j++; }
        else j=nxt[j];
    }
    return j>m ? i-m : 0;
}
```

为什么还需要 nextval？第 5 位 b 失配，按 next 应退到第 2 位，而第 2 位也是 b，比较结果一定还是失败。所以可以继续退到 `nextval[2]`，也就是 1。

预处理需要 \(O(m)\) 时间，匹配时 i 不回退，j 回退的总距离不超过它累计前进的距离。总时间为 \(O(n+m)\)，辅助空间为 \(O(m)\)。
