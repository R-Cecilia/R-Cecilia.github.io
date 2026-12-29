---
title: 二叉树的建立、重构和遍历应用
description: 根据遍历序列确定子树，递归求深度、统计结点、交换和复制。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
relations: ["/notes/algorithms/search/bst/"]
---
# 二叉树的建立、重构和遍历应用

以下函数沿用[二叉链表](/notes/data-structures/trees/operations/)中的 TreeNode。建好的树用 DestroyBiTree 释放。

## 1 带空标记的先序序列

只知道先序是 AB，B 可以是左孩子，也可以是右孩子。如果用 `#` 表示空树，`AB###` 和 `A#B##` 就能区分这两种情况。

```C++
TreeNode* Create(istream& in){
    char c;
    if(!(in>>c) || c=='#') return nullptr;
    TreeNode* p=new TreeNode{c};
    p->left=Create(in);
    p->right=Create(in);
    return p;
}
```

假设输入合法，每次读一个符号。遇到空标记立即返回，否则按根、左、右的顺序建树。n 个结点有 \(n+1\) 个空指针，所以完整序列有 \(2n+1\) 个符号。输出时也可以按这个规则写回空标记。

## 2 先序和中序重构二叉树

```text
先序   A | B D E | C F
中序   D B E | A | C F
```

1. 先序第一个 A 是根。在中序里找到 A，左边的 DBE 属于左子树，右边的 CF 属于右子树。
2. 左子树有 3 个结点，所以先序中接下来的 BDE 都属于左子树。左子树的根就是 B。
3. 在 DBE 中找到 B，得到左孩子 D 和右孩子 E。右边同理，C 只有右孩子 F。

```C++
// 已知两个序列合法，结点值互不相同。中序区间为 [l,r)
TreeNode* Build(const string& pre,int start,int l,int r,
                const unordered_map<char,int>& pos){
    if(l==r) return nullptr;
    char c=pre[start];
    int k=pos.at(c);
    TreeNode* p=new TreeNode{c};
    p->left=Build(pre,start+1,l,k,pos);
    p->right=Build(pre,start+1+k-l,k+1,r,pos);
    return p;
}
```

先用 `pos[in[i]]=i` 记录中序位置，初始调用 `Build(pre,0,0,in.size(),pos)`，平均时间为 \(O(n)\)。每次线性扫描找根最坏需要 \(O(n^2)\)。

中序和后序也可以唯一重构，改成从后序末尾取根即可。若从后往前依次读后序，要先建右子树。先序加后序一般不能唯一确定，刚才只有 A、B 的两棵树后序都是 BA。

## 3 遍历的应用

```C++
int Depth(TreeNode* p){
    if(!p) return 0;
    return 1+max(Depth(p->left),Depth(p->right));
}
int Count(TreeNode* p){
    if(!p) return 0;
    return 1+Count(p->left)+Count(p->right);
}
void Mirror(TreeNode* p){
    if(!p) return;
    swap(p->left,p->right);
    Mirror(p->left);
    Mirror(p->right);
}
TreeNode* Copy(TreeNode* p){
    if(!p) return nullptr;
    return new TreeNode{p->data,Copy(p->left),Copy(p->right)};
}
```

统计叶子时，空树返回 0，左右都空的结点返回 1，其余结点只把两边的结果相加。复制要重新开辟结点，只复制根指针会让两棵树共享同一片空间。销毁时先释放左右子树，再释放根，正好是后序。

## 4 n 个结点有多少种形态？

固定先序，若左子树有 i 个结点，右子树就有 \(n-1-i\) 个。左右形态独立选择，先相乘，再对 i 求和：
\[
C_0=1,\qquad C_n=\sum_{i=0}^{n-1}C_i C_{n-1-i}
=\frac1{n+1}\binom{2n}{n}
\]
这是卡特兰数。空树算一种，所以 \(C_3=2+1+2=5\)。固定互异关键字的中序次序，二叉排序树也有这么多种形态。

## 5 由中序和后序还原，再侧向打印

已知中序 DBGEACF、后序 DGEBFCA。最后的 A 是根，中序中 A 左边 DBGE 有 4 个结点，右边 CF 有 2 个。相应的后序拆成 DGEB、FC 和 A。左子树根为 B，右子树根为 C。继续拆分，得到先序 **ABDEGCF**。

```text
       A
      / \
     B   C
    / \   \
   D   E   F
      /
     G
```

下面假设序列合法且结点值互异。pos 用中序预处理，初值 k 为后序长度减 1，区间为左闭右开。

```C++
TreeNode* FromPost(const string& post,int& k,int l,int r,
                   const unordered_map<char,int>& pos){
    if(l==r) return nullptr;
    char c=post[k--];
    int m=pos.at(c);
    TreeNode* p=new TreeNode{c};
    p->right=FromPost(post,k,m+1,r,pos);
    p->left=FromPost(post,k,l,m,pos);
    return p;
}
void PrintBiTree(TreeNode* p,int level=0){
    if(!p) return;
    PrintBiTree(p->right,level+1);
    cout<<string(4*level,' ')<<p->data<<'\n';
    PrintBiTree(p->left,level+1);
}
int LeafCount(TreeNode* p){
    if(!p) return 0;
    if(!p->left && !p->right) return 1;
    return LeafCount(p->left)+LeafCount(p->right);
}
```

输出顺序为右、根、左。把屏幕左侧当树根，越往右层次越深。

```text
        F
    C
A
        E
            G
    B
        D
```

叶子为 D、G、F，共 3 个。这里不能直接用完全二叉树的公式，因为 C 缺左孩子却有右孩子。
