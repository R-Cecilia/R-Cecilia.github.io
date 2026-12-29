---
title: 单链表
description: 带头结点的单链表如何建表、查找、插入和删除。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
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

## 5 把单链表的基本操作连起来

下面仍用带头结点的 Node。先让 `Node* L=InitList()`，此时头结点已经存在，表长为 0。销毁后的空指针和已经初始化的空表要分清。

```C++
Node* InitList(){ return new Node{0,nullptr}; }
bool ListEmpty(Node* L){ return L->next==nullptr; }

bool GetElem(Node* L,int i,int& e){
    if(i<1) return false;
    Node* p=GetNode(L,i);
    if(!p) return false;
    e=p->data;
    return true;
}
int LocateElem(Node* L,int x){
    int i=1;
    for(Node* p=L->next;p;p=p->next,++i)
        if(p->data==x) return i;
    return 0;
}
Node* Before(Node* L,int x){
    Node* p=L;
    while(p->next && p->next->data!=x) p=p->next;
    return p; // 找不到就停在尾结点
}
bool PriorElem(Node* L,int x,int& e){
    Node* p=Before(L,x);
    if(!p->next || p==L) return false;
    e=p->data;
    return true;
}
bool NextElem(Node* L,int x,int& e){
    Node* p=Before(L,x)->next;
    if(!p || !p->next) return false;
    e=p->next->data;
    return true;
}
```

例如 `L → 3 → 5 → 8`，找 5 时 p 停在 3，`p->next` 指向 5，`p->next->next` 指向 8。找 3 时 p 停在头结点，不能返回头结点的数据。找 9 时 p 虽停在 8，但 9 根本不存在，也不能把 8 当成它的前驱。

## 6 按值删除、有序插入和集合求并

```C++
bool DeleteFirst(Node* L,int x){
    Node* p=Before(L,x);
    if(!p->next) return false;
    Node* q=p->next;
    p->next=q->next;
    delete q;
    return true;
}
void OrderInsert(Node* L,int x){
    Node* p=L;
    while(p->next && p->next->data<=x) p=p->next;
    p->next=new Node{x,p->next};
}
void UnionList(Node* a,Node* b){
    for(Node* q=b->next;q;q=q->next){
        Node* p=Before(a,q->data);
        if(!p->next) p->next=new Node{q->data,nullptr};
    }
}
```

有序插入假设原表非递减。`<=` 让新元素排在已有的同值元素之后。集合求并则在找不到时直接利用返回的尾结点追加，无需再走一遍链表。原 A 内部应当没有重复值，合并后不保证有序。

## 7 遍历、清空和销毁

```C++
bool ListTraverse(Node* L,bool (*visit)(int)){
    for(Node* p=L->next;p;p=p->next)
        if(!visit(p->data)) return false;
    return true;
}
void DestroyList(Node*& L){
    if(!L) return;
    Clear(L);
    delete L;
    L=nullptr;
}
```

按顺序执行下面几步，尤其注意最后两步的区别。

| 操作 | 数据结点 | 返回结果 |
| --- | --- | --- |
| 初始化 | 空 | L 指向头结点 |
| 先后在第 1 位插入 5 和 3 | 3，5 | 两次均成功 |
| 有序插入 4 | 3，4，5 | 前驱为 3 |
| 删除第 2 个元素 | 3，5 | 带回 4 |
| 删除值为 8 的结点 | 3，5 | 失败，表不变 |
| Clear(L) | 空 | L 仍可用于插入 |
| DestroyList(L) | 表已销毁 | L 为空指针 |

没有附加长度域时，判空 \(O(1)\)，求长度、遍历、清空、销毁均需 \(O(n)\)。查找以及按值增删最坏为 \(O(n)\)，辅助指针只占 \(O(1)\)。若维护长度和尾指针，每次增删时都要更新长度，若尾结点变化还要同步更新尾指针。
