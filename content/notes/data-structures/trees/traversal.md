---
title: 二叉树的遍历
description: 递归和非递归遍历、层次遍历与表达式树。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 二叉树的遍历

遍历要求每个结点恰好访问一次。以下面的二叉树为例，先访问左子树，再访问右子树，根在什么时候访问？

```text
        A
       / \
      B   C
     / \   \
    D   E   F
```

| 遍历 | 顺序 | 结果 |
| --- | --- | --- |
| 先序 | 根左右 | ABDECF |
| 中序 | 左根右 | DBEACF |
| 后序 | 左右根 | DEBFCA |
| 层次 | 逐层从左到右 | ABCDEF |

## 1 递归遍历

下面沿用[树和二叉树的基本操作](/notes/data-structures/trees/operations/)中的 TreeNode，包含 data、left 和 right。将输出语句移动到相应位置，就得到另外两种遍历。

```C++
void PreOrder(TreeNode* p){
    if(!p) return;
    cout<<p->data;          // 先序
    PreOrder(p->left);
    // 中序在这里访问
    PreOrder(p->right);
    // 后序在这里访问
}
```

先序的第一个和后序的最后一个都是根。中序第一个结点从根一直往左找，最后一个一直往右找。后序第一个优先走左、缺左走右，直到叶子；先序最后一个则优先走右、缺右走左。

对于表达式树，运算符放在分支结点，操作数放在叶子。以 \((a+b(c-d))-e/f\) 为例，b 和括号之间是乘法。

```text
先序   - + a * b - c d / e f
中序   ((a+(b*(c-d)))-(e/f))
后序   a b c d - * + e f / -
```

中序输出时对子表达式补上括号，才能保留原来的运算顺序。

## 2 非递归遍历

先序可以先压根，每次弹出一个结点访问，然后**先压右孩子，再压左孩子**。因为栈后进先出，左孩子会先被处理。

另一种写法沿左边一直向下，栈保存将来要回来处理右子树的结点。先序在进栈时访问，中序在出栈时访问。

```C++
void Walk(TreeNode* p,bool preorder){
    stack<TreeNode*> s;
    while(p || !s.empty()){
        while(p){
            if(preorder) cout<<p->data;
            s.push(p);
            p=p->left;
        }
        p=s.top(); s.pop();
        if(!preorder) cout<<p->data;
        p=p->right;
    }
}
```

以后序为例，左边走完还不能立即访问根。需要记住上一次访问的结点 last，判断右子树是否也已经访问完。

```C++
void PostOrder(TreeNode* p){
    stack<TreeNode*> s;
    TreeNode* last=nullptr;
    while(p || !s.empty()){
        if(p){
            s.push(p);
            p=p->left;
        }else{
            TreeNode* q=s.top();
            if(q->right && q->right!=last) p=q->right;
            else{
                cout<<q->data;
                last=q;
                s.pop();
            }
        }
    }
}
```

## 3 层次遍历

先访问的双亲，它的孩子也应该先访问，所以这里使用队列。

```C++
void LevelOrder(TreeNode* root){
    if(!root) return;
    queue<TreeNode*> q;
    q.push(root);
    while(!q.empty()){
        auto p=q.front(); q.pop();
        cout<<p->data;
        if(p->left) q.push(p->left);
        if(p->right) q.push(p->right);
    }
}
```

例如 A 出队后队列是 B、C，B 出队后变成 C、D、E。所有遍历的时间都是 \(O(n)\)。深度优先需要 \(O(h)\) 的栈空间，层次遍历需要 \(O(w)\) 的队列空间，其中 w 是最大层宽。

## 4 只把右子树压栈的先序遍历

课件的非递归算法 1 有一个特别之处，沿左边走时，只把将来还要访问的右子树根压入栈。栈底预先压一个空指针作监视哨。

```C++
void PreOrderRight(TreeNode* p){
    stack<TreeNode*> s;
    s.push(nullptr);
    while(p){
        cout<<p->data;
        if(p->right) s.push(p->right);
        if(p->left) p=p->left;
        else{
            p=s.top();
            s.pop();
        }
    }
}
```

仍用本篇开头的树。访问 A 后压 C，访问 B 后压 E，走到 D 时从栈底到栈顶依次是空指针、C、E。接下来弹 E，再弹 C。C 只有右孩子 F，先压 F，再立即弹出 F。

**n 个结点时，栈的最大容量是多少？**

假设某一时刻栈中有 k 个非空指针。它们指向 k 个还没访问的右孩子，另外已经访问过 k 个不同的双亲，因此 \(2k\le n\)。再算上栈底的监视哨，最大容量为
\[
\lfloor n/2\rfloor+1
\]

```text
        A
       / \
      B   a
     / \
    C   b
   / \
  D   c
```

这棵树有 7 个结点，访问 C 后可以同时存放空指针、a、b、c。去掉 D 后剩 6 个结点，压入 c 还没弹出时同样达到 4 个位置。这里计算的是压栈后可能出现的瞬时峰值。

## 5 中序遍历的首尾结点

```C++
TreeNode* FirstInOrder(TreeNode* p){
    while(p && p->left) p=p->left;
    return p;
}
TreeNode* LastInOrder(TreeNode* p){
    while(p && p->right) p=p->right;
    return p;
}
```

只顺着一条链走，时间为 \(O(h)\)，辅助空间为 \(O(1)\)。如果根没有左孩子，根就是中序第一个结点，即使它有很深的右子树。
