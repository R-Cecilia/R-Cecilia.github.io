---
title: 平衡二叉树与旋转
description: 用平衡因子判断 LL、RR、LR 和 RL，分析 AVL 树的高度。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 平衡二叉树与旋转

## 1 为什么要旋转？

把 10、20、30 依次插入二叉排序树，三个结点排成一条向右的链。若把 20 提到根，10、30 分别放在左右两边，中序序列没变，查找 30 却少比较一次。

AVL 树要求每棵子树都是平衡二叉排序树。定义平衡因子
\[
BF(p)=h(p\to left)-h(p\to right)
\]
空树高度为 0，叶子高度为 1。任意结点的平衡因子只能是 -1、0 或 1。

## 2 最小不平衡子树

插入后沿原路径向根回溯，找到第一个平衡因子绝对值为 2 的结点 A。根据从 A 往插入位置走的前两步分类：

| 类型 | 插入次序举例 | 调整 |
| --- | --- | --- |
| LL | 30，20，10 | A 右旋 |
| RR | 10，20，30 | A 左旋 |
| LR | 30，10，20 | 左孩子先左旋，再对 A 右旋 |
| RL | 10，30，20 | 右孩子先右旋，再对 A 左旋 |

以右旋为例：

```text
        A                B
       / \              / \
      B   T3    →      T1  A
     / \                  / \
    T1  T2               T2  T3
```

T2 的关键字都在 B 和 A 之间，所以由 B 的右子树变成 A 的左子树，中序次序仍是 T1、B、T2、A、T3。

## 3 插入的实现

```C++
struct AVL{
    int key,h=1;
    AVL *left=nullptr,*right=nullptr;
};
int H(AVL* p){ return p?p->h:0; }
void Update(AVL* p){ p->h=1+max(H(p->left),H(p->right)); }

AVL* Right(AVL* a){
    AVL* b=a->left;
    a->left=b->right;
    b->right=a;
    Update(a); Update(b);
    return b;
}
AVL* Left(AVL* a){
    AVL* b=a->right;
    a->right=b->left;
    b->left=a;
    Update(a); Update(b);
    return b;
}
AVL* InsertAVL(AVL* a,int x){
    if(!a) return new AVL{x};
    if(x<a->key) a->left=InsertAVL(a->left,x);
    else if(x>a->key) a->right=InsertAVL(a->right,x);
    else return a;
    Update(a);
    int bf=H(a->left)-H(a->right);
    if(bf==2){
        if(x>a->left->key) a->left=Left(a->left);
        return Right(a);
    }
    if(bf==-2){
        if(x<a->right->key) a->right=Right(a->right);
        return Left(a);
    }
    return a;
}
```

调用时写 `root=InsertAVL(root,x)`。先更新下沉的旧根，再更新新根。插入时最小不平衡子树调整后能恢复到插入前的高度。删除时子树可能继续变矮，需要向上检查多个祖先，此时按孩子的平衡因子选择旋转。

## 4 AVL 树的高度

高度为 h 时，最少有多少个结点？一边高 \(h-1\)，另一边至少高 \(h-2\)，所以
\[
N(0)=0,\quad N(1)=1,\quad N(h)=1+N(h-1)+N(h-2)
\]
依次得到 0、1、2、4、7、12。\(N(h)+1\) 按斐波那契数列增长，因此树高为 \(O(\log n)\)。查找、插入、删除都是 \(O(\log n)\)，一次旋转只要 \(O(1)\)。外存索引还要减少读盘次数，通常使用多路的 B 树或 B+ 树。
