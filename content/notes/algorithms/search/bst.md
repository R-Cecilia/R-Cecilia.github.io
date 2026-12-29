---
title: 二叉排序树
description: 二叉查找树的构造、查找、删除和平均查找长度。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
relations: ["/notes/algorithms/dp/optimal-bst/"]
---
# 二叉排序树

二叉排序树也叫二叉查找树（Binary Search Tree，BST）。空树是二叉排序树。对非空树，左子树所有关键字都小于根，右子树所有关键字都大于根，左右子树也都是二叉排序树。这里不插入重复值。

## 1 查找和插入

依次插入 35、15、45、10、25、50、20、30：

```text
          35
        /    \
      15      45
     /  \       \
   10   25       50
       /  \
      20  30
```

中序遍历得到递增序列。查找 22 会经过 35、15、25、20，最后走到 20 的右空指针。这个失败位置正好是插入 22 的位置。

```C++
struct BST{
    int key;
    BST *left=nullptr,*right=nullptr;
};

BST* Search(BST* p,int x){
    while(p && p->key!=x)
        p=x<p->key?p->left:p->right;
    return p;
}

bool Insert(BST*& p,int x){
    if(!p){
        p=new BST{x};
        return true;
    }
    if(x==p->key) return false;
    if(x<p->key) return Insert(p->left,x);
    return Insert(p->right,x);
}
```

从 `BST* root=nullptr` 开始依次调用 Insert 就能建树。这里用指针的引用，因为插入后要改变原来的空指针，包括根指针。

## 2 删除

1. 叶子结点直接删去，双亲相应的指针置空。
2. 只有一棵子树，让它的孩子接替它。
3. 左右子树都有，用中序直接前驱（左子树的最右结点）或直接后继（右子树的最左结点）代替，再删除原来的前驱或后继。

```C++
bool Erase(BST*& p,int x){
    if(!p) return false;
    if(x<p->key) return Erase(p->left,x);
    if(x>p->key) return Erase(p->right,x);
    if(p->left && p->right){
        BST* q=p->left;
        while(q->right) q=q->right;
        p->key=q->key;
        return Erase(p->left,q->key);
    }
    BST* old=p;
    p=p->left?p->left:p->right;
    delete old;
    return true;
}
```

例如删 35，用 30 补到根，再删除 25 的右孩子。若结点保存整条记录，相关数据也要一起换。另一种方法是让左子树整体上移，再把原右子树接到左子树最右结点的右边。非递归删除要记下双亲以及被删结点在哪一侧，删根时单独更新根指针。

## 3 查找效率

成功时比较次数等于结点层次，失败时等于走到空指针前访问的实际结点数。上图等概率成功时为 \((1+2\times2+3\times3+4\times2)/8=22/8\)。9 个失败位置中，1 个经过 2 次比较，4 个经过 3 次，4 个经过 4 次，平均 \(30/9\)。

查找、插入和删除均为 \(O(h)\)。同一组关键字按不同次序插入，树形可能不同。高度按边数计最小为 \(\lfloor\log_2 n\rfloor\)，最大为 \(n-1\)。递增输入会退化成单链，逐个插入建树要 \(O(n^2)\)。

固定互异关键字后，中序序列已经确定，每种二叉树形态对应一棵二叉排序树，数量是卡特兰数。要控制最坏查找时间，就需要限制树高。

## 4 非递归删除

递归版用引用修改子树根。非递归版可以记录“哪个指针指向当前结点”。一开始是根指针的地址，往左走就改为左孩子指针的地址，往右走同理。

```C++
bool EraseIterative(BST*& root,int x){
    BST** link=&root;
    while(*link && (*link)->key!=x){
        BST* p=*link;
        link=x<p->key?&p->left:&p->right;
    }
    if(!*link) return false;
    BST* p=*link;
    if(p->left && p->right){
        link=&p->left;
        while((*link)->right) link=&(*link)->right;
        p->key=(*link)->key;
        p=*link; // 真正要释放的是前驱
    }
    *link=p->left?p->left:p->right;
    delete p;
    return true;
}
```

分三种情况看最后一次赋值：

- 删除根且只有右孩子，link 仍指向 root，直接让 root 接管右子树。
- 前驱就是左孩子，link 指向原根的 left，要把前驱自己的左孩子接到这个位置。
- 前驱在更深处，link 指向前驱双亲的 right。前驱没有右孩子，但可能有左孩子，不能直接置空。

例如按 8、4、10、6、5 建树，删除 8，前驱为 6，它还有左孩子 5。新根的值变成 6，4 的右孩子变成 5。查找和找前驱都沿树向下，时间为 \(O(h)\)，额外空间为 \(O(1)\)。
