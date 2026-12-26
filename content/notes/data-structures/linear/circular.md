---
title: 循环链表和双向链表
description: 从尾指针合并循环链表，再看双向链表的指针修改顺序。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 循环链表和双向链表

## 1 循环单链表

把单链表最后一个结点的 next 指回第一个结点，沿着 next 走就能回到原来的位置。

- 不带头结点时，非空表的尾结点指向首元结点，只有一个结点时指向自己。
- 带头结点时，尾结点指向头结点 L，空表满足 `L->next==L`。

建表时先让头结点指向自己。尾插一个新结点时，让它指向 L，再把原尾结点连到它，更新尾指针。遍历的终止条件也要跟着改变：

```C++
for(Node* p=L->next;p!=L;p=p->next)
    cout<<p->data<<" ";
```

普通单链表只给头指针时，拼接 A、B 要先沿 A 找表尾。循环链表若保存的是**尾指针**，就可以同时找到表尾和表头。

```C++
// 两个独立的带头结点循环表。拼接后只保留 A 的头结点
Node* Join(Node* a,Node* b){
    Node* ha=a->next;
    Node* hb=b->next;
    if(b==hb){
        delete hb;
        return a;
    }
    a->next=hb->next;
    b->next=ha;
    delete hb;
    return b;
}
```

返回值是新的尾指针，原 B 不再单独使用。整个过程只修改常数个指针，时间复杂度为 \(O(1)\)。

## 2 双向循环链表

单链表知道 p 后，找它的后继很方便，找前驱却要绕一圈。双向链表增加一个 prior 域。

```C++
struct DNode{
    int data;
    DNode *prior,*next;
};

void InsertBefore(DNode* p,int x){
    DNode* s=new DNode{x,p->prior,p};
    p->prior->next=s;
    p->prior=s;
}

void Erase(DNode* p){ // p 是数据结点
    p->prior->next=p->next;
    p->next->prior=p->prior;
    delete p;
}
```

带头结点的空表初始时 `L->prior=L->next=L`。每次在 L 前插入就是尾插，在 `L->next` 前插入就是头插。从 `L->prior` 出发沿 prior 走，可以逆序输出。

检查指针是否接对，有一个很简单的方法。对环上的任一结点 p，都应该满足 `p->next->prior==p` 和 `p->prior->next==p`。

## 3 链表练习

- 判断环和寻找入环点（141、142）：快指针一次走两步，慢指针一次走一步。若相遇，把一个指针放回起点，再一起每次走一步，下一次重合的位置就是入口。
- 相交链表（160）：两个指针分别走 A 接 B 和 B 接 A，走过的总长度相同。比较的是结点地址。
- 两数相加（2）按位保存进位。删除排序链表中的重复元素 II（82）让前驱一次跳过整段重复值。
- 两两交换（24）和 K 个一组翻转（25）先保存下一组的入口。重排链表（143）可以先找中点、逆置后半段，再交替合并。设计链表（707）可以用来检查空表和首尾操作。
