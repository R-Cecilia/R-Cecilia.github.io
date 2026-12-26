---
title: 栈的表示和实现
description: 顺序栈、链栈、出栈次序和最小栈。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 栈的表示和实现

栈（Stack）只允许在同一端插入和删除。这一端叫栈顶，另一端叫栈底。最后进去的元素最先出来，即后进先出（LIFO）。

初始化得到空栈，`Push` 入栈，`Pop` 出栈，`GetTop` 只读栈顶。后两个操作都要先检查栈是否为空，空栈继续弹出叫下溢，栈满后无法继续压入叫上溢。

## 1 顺序栈

这里让 top 指向**下一个可以写入的位置**。

```C++
struct SqStack{
    int base[100],top=0;
    bool push(int x){
        if(top==100) return false;
        base[top++]=x;
        return true;
    }
    bool pop(int& x){
        if(top==0) return false;
        x=base[--top];
        return true;
    }
    bool getTop(int& x) const{
        if(!top) return false;
        x=base[top-1];
        return true;
    }
};
```

换成动态分配的指针，base 指向栈底，top 初始等于 base，长度为 `top-base`，满栈满足 `top-base==stacksize`。扩容前要记下长度 len，换地址后重新令 `top=base+len`。

另一种写法让整型 top 指向当前栈顶，初值为 -1，入栈用 `base[++top]=x`，出栈用 `x=base[top--]`。两种约定不能混着用。

## 2 链栈

选单链表的表头作为栈顶，不带头结点，空栈的 top 为空指针。

```C++
struct Link{
    int data;
    Link* next;
};
void Push(Link*& top,int x){
    top=new Link{x,top};
}
bool Pop(Link*& top,int& x){
    if(!top) return false;
    Link* p=top;
    x=p->data;
    top=p->next;
    delete p;
    return true;
}
```

入栈和出栈均为 \(O(1)\)。清空链栈要逐个释放结点，顺序栈只需将栈顶退回栈底，销毁动态顺序栈再释放底层数组。

C++ 中 `stack<int> s` 提供 `push(x)`、`top()`、`pop()`、`empty()`、`size()`。注意 `pop()` 没有返回值，要先取值再弹出。

## 3 出栈序列

按 A、B、C、D 的顺序入栈，允许边进边出。

- BDCA：压 A、B，弹 B，压 C、D，依次弹 D、C、A。
- CBDA：压 A、B、C，弹 C、B，再压 D，弹 D、A。

为什么 CABD 不行？C 出栈时 B 还压在 A 上面。一般地，对按 1 到 n 入栈的序列，只要出现 \(k,i,j\) 这样的相对顺序，且 \(i<j<k\)，就不可能实现。

反过来，按目标序列模拟，需要哪个就一直压到它出现。若首次失败，目标 i 已经在栈里，被某个更大的 j 挡住。此前一定为了输出更大的 k 才压过 j，且 j 还没输出，于是出现了 \(k,i,j\)。这也证明了充分性。

## 4 怎样在常数时间内取最小值？

每次压入 x 时，连同当前最小值一起保存。空栈压入 \((x,x)\)，否则压入 \((x,\min(x,旧最小值))\)。例如依次压入 3、1、1，弹掉一个 1 后前一个 1 仍然是最小值。用链栈保存这些二元组，三个操作都只需要 \(O(1)\)，空间为 \(O(n)\)。
