---
title: 单链表
description: 带头结点的单链表如何建表、查找、插入和删除。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 单链表

## 1 头指针、头结点和首元结点

单链表的每个结点包含数据域 data 和指针域 next。结点的存储地址可以不连续，逻辑上的下一个元素由 next 指出。

```text
L → [头结点] → [3] → [5] → [8] → nullptr
                ↑            ↑
             首元结点       尾结点
```

头指针 L 保存第一个结点的地址。头结点是额外加的辅助结点，不计入表长。首元结点才是存放第一个数据元素的结点。

不带头结点时，空表满足 `L==nullptr`，在表头插入还要改 L。带头结点时，空表满足 `L->next==nullptr`，第一个元素也有了可以操作的前驱。

## 2 建表

```C++
struct Node{
    int data;
    Node* next;
};

Node* CreateList(const vector<int>& a,bool headInsert){
    Node* L=new Node{0,nullptr};
    Node* tail=L;
    for(int x:a){
        if(headInsert)
            L->next=new Node{x,L->next};
        else{
            tail->next=new Node{x,nullptr};
            tail=tail->next;
        }
    }
    return L;
}
```

依次输入 3、5、8，头插法得到 8、5、3，尾插法得到 3、5、8。尾插法用 tail 记住表尾，建表只需 \(O(n)\)。每次都从头找尾结点，建表就需要 \(O(n^2)\)。

## 3 查找、插入和删除

```C++
Node* GetNode(Node* L,int i){
    if(i<0) return nullptr;
    while(L && i>0){
        L=L->next;
        i--;
    }
    return L; // 第 0 个是头结点
}

bool Insert(Node* L,int i,int x){
    if(i<1) return false;
    Node* p=GetNode(L,i-1);
    if(!p) return false;
    Node* s=new Node{x,p->next};
    p->next=s;
    return true;
}

bool Delete(Node* L,int i,int& x){
    if(i<1) return false;
    Node* p=GetNode(L,i-1);
    if(!p || !p->next) return false;
    Node* q=p->next;
    x=q->data;
    p->next=q->next;
    delete q;
    return true;
}
```

为什么插入时要先让 `s->next` 指向原来的后继？如果先令 `p->next=s`，再令 `s->next=p->next`，s 就指向了自己，后面的链也找不到了。

按值查找从首元开始，遇到第一个值为 x 的结点就停。要删除第一个 x，可以让 p 停在它的前驱，即循环条件写成 `p->next && p->next->data!=x`。求前驱时要排除头结点，求后继时还要判断是否到了表尾。

## 4 遍历和清空

```C++
int Length(Node* L){
    int n=0;
    for(Node* p=L->next;p;p=p->next) n++;
    return n;
}

void Clear(Node* L){
    while(L->next){
        Node* q=L->next;
        L->next=q->next;
        delete q;
    }
}
```

遍历时把 `n++` 换成对数据的访问即可。销毁时还要在 `Clear(L)` 之后执行 `delete L`，并将调用方的 L 置空。

| 操作 | 顺序表 | 单链表 |
| --- | --- | --- |
| 按位序取元素 | \(O(1)\) | \(O(n)\) |
| 无序表按值查找 | \(O(n)\) | \(O(n)\) |
| 已知前驱，在中间插入或删除其后继 | 通常要移动元素 | \(O(1)\) |
| 空间 | 连续，可能预留空位 | 按需申请，每个结点另存指针 |

所以“链表插入只需要常数时间”有个前提，已经找到了前驱。如果只告诉我们位序 i，定位本身就可能花 \(O(n)\) 时间。
