---
title: 平衡二叉树与旋转
description: 用平衡因子判断 LL、RR、LR 和 RL，分析 AVL 树的高度。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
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

如果把根的高度记为 0，空树就是 −1，整套高度都比上文少 1。设 \(F_0=0,F_1=1\)，按本篇的层数计高有 \(N(h)=F_{h+2}-1\)，按课件的边数计高则为 \(N(h)=F_{h+3}-1\)。两种约定的平衡因子相同。

## 5 删除结点后怎样恢复平衡？

先按二叉排序树的规则删除，再沿着实际删除位置向根回溯。插入时可以看新关键字落在左边还是右边，删除时关键字已经离开树了，直接看**较高孩子的平衡因子**更方便。

假设失衡结点为 A，较高的孩子为 B，仍按左高减右高计算。

| BF(A) | BF(B) | 操作 | 调整后相对删除前的高度 |
| --- | --- | --- | --- |
| +2 | +1 | A 右旋 | 降 1 |
| +2 | 0 | A 右旋 | 不变 |
| +2 | −1 | B 左旋，A 右旋 | 降 1 |
| −2 | −1 | A 左旋 | 降 1 |
| −2 | 0 | A 左旋 | 不变 |
| −2 | +1 | B 右旋，A 左旋 | 降 1 |

### 5.1 为什么要单独看 BF(B)=0？

```text
       4              4               2
      / \            /               / \
     2   5   删5    2       右旋    1   4
    / \      →     / \       →         /
   1   3          1   3               3
```

删除 5 后，4 的平衡因子变为 +2，左孩子 2 的平衡因子为 0。对 4 右旋就够了。旋转后高度仍为 3，所以上层不会因为这次删除改变高度。

若原树没有结点 3，删除 5 后左孩子的平衡因子为 +1。右旋后新子树只有两层，比删除前矮了一层，它的双亲可能继续失衡。

### 5.2 代码实现

沿用上面的 H、Update、Left 和 Right。两个孩子都在时用左子树的最大值替换，随后在左子树中删除原来的前驱。

```C++
int BF(AVL* p){ return p?H(p->left)-H(p->right):0; }

AVL* Rebalance(AVL* p){
    if(!p) return nullptr;
    Update(p);
    if(BF(p)>1){
        if(BF(p->left)<0) p->left=Left(p->left);
        return Right(p);
    }
    if(BF(p)<-1){
        if(BF(p->right)>0) p->right=Right(p->right);
        return Left(p);
    }
    return p;
}
AVL* EraseAVL(AVL* p,int x){
    if(!p) return nullptr;
    if(x<p->key) p->left=EraseAVL(p->left,x);
    else if(x>p->key) p->right=EraseAVL(p->right,x);
    else if(!p->left || !p->right){
        AVL* child=p->left?p->left:p->right;
        delete p;
        return child;
    }else{
        AVL* q=p->left;
        while(q->right) q=q->right;
        p->key=q->key;
        p->left=EraseAVL(p->left,q->key);
    }
    return Rebalance(p);
}
```

调用 `root=EraseAVL(root,x)`，要接住可能变化的新根。找不到 x 时原树保持不变。这里即使高度没变也返回上一层检查一次，便于统一处理。每层只更新高度并做常数次旋转，总时间和递归栈空间均为 \(O(\log n)\)。

### 5.3 删除可能连续引起两次失衡

依次插入 8、4、10、2、6、9、11、1、3、5、7、12、0。删除 9 后，10 的右边比左边高两层，先对 10 左旋，右子树高度从 3 降为 2。回到 8 时左子树仍有 4 层，8 又需要右旋。最后整棵树的根变成 4。所以只修复离删除点最近的失衡结点还不够。
