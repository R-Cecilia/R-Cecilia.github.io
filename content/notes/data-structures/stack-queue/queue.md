---
title: 链队列和循环队列
description: 队头队尾的含义、假满、判空判满和队长。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
relations: ["/notes/data-structures/graph/traversal/"]
---
# 链队列和循环队列

队列（Queue）在队尾插入，在队头删除，先进先出（FIFO）。`GetHead` 只读队头，`DeQueue` 则在取值后删除队头元素。

## 1 链队列

带头结点时 front 指向头结点，rear 指向最后一个结点，空队列的两个指针指向同一个头结点。

```C++
struct QNode{ int data; QNode* next; };
struct LinkQueue{
    QNode* front=new QNode{0,nullptr};
    QNode* rear=front;
    LinkQueue()=default;
    LinkQueue(const LinkQueue&)=delete;
    LinkQueue& operator=(const LinkQueue&)=delete;
    void push(int x){
        rear->next=new QNode{x,nullptr};
        rear=rear->next;
    }
    bool pop(int& x){
        if(front==rear) return false;
        QNode* p=front->next;
        x=p->data;
        front->next=p->next;
        if(rear==p) rear=front;
        delete p;
        return true;
    }
    ~LinkQueue(){
        int x;
        while(pop(x)){}
        delete front;
    }
};
```

最容易遗漏的是删除最后一个元素。此时若不修改 rear，它就指向已经释放的结点。非空时队头值为 `front->next->data`，从首元沿 next 可以遍历和统计长度。

## 2 循环队列

顺序队列让 front 指向队头，rear 指向下一次写入的位置。非循环队列长度为 `rear-front`，出队只让 front 后移。rear 到达数组末尾时，即使前面还有空位也不能再插入，这就是**假满**。

把数组看成一个环，走到末尾再回到 0。问题是，空队和装满一圈后都会有 `front==rear`，怎么区分？

可以另设计数器或标志位，也可以空出一个位置。下面采用后一种方法，数组长度为 m，最多放 \(m-1\) 个元素。

```C++
struct CircleQueue{
    static constexpr int m=6;
    int a[m],front=0,rear=0;
    int size() const { return (rear-front+m)%m; }
    bool push(int x){
        if((rear+1)%m==front) return false;
        a[rear]=x;
        rear=(rear+1)%m;
        return true;
    }
    bool pop(int& x){
        if(front==rear) return false;
        x=a[front];
        front=(front+1)%m;
        return true;
    }
};
```

例如 m 为 6，rear 为 0，front 为 3，此时元素在 3、4、5。出队一次再入队两次，front 变成 4，rear 变成 2，长度为 4。

注意数组若写成 `A[0..m]`，实际长度为 \(m+1\)，取模时也要换成 \(m+1\)。循环队列扩容时不能只改模数，要把原来的元素按出队次序重新排好。

## 3 应用

打印缓冲区可以协调 CPU 和打印机的速度，多用户竞争资源时可以按到达次序服务，离散事件模拟可以用队列保存等待的顾客。

STL 的 `queue<int> q` 用 `push` 入队，`front` 和 `back` 取队头和队尾，`pop` 出队，`empty` 判空，`size` 求长度。若把队列元素全部依次出队压栈，再依次弹栈入队，原队列就被逆置了。

## 4 链队列的其他基本操作

写下 `LinkQueue q;` 时，前面结构体中的初始值会创建头结点，并把 rear 也指向它。`q.push(x)` 对应 EnQueue，`q.pop(x)` 对应 DeQueue。下面补齐只读操作和清空操作。

```C++
bool QueueEmpty(const LinkQueue& q){ return q.front==q.rear; }
bool GetHead(const LinkQueue& q,int& e){
    if(QueueEmpty(q)) return false;
    e=q.front->next->data;
    return true;
}
int QueueLength(const LinkQueue& q){
    int n=0;
    for(auto p=q.front->next;p;p=p->next) ++n;
    return n;
}
void QueueTraverse(const LinkQueue& q,void (*visit)(int)){
    for(auto p=q.front->next;p;p=p->next) visit(p->data);
}
void ClearQueue(LinkQueue& q){
    int e;
    while(q.pop(e)){}
}
```

例如队列中只有 6，`GetHead(q,e)` 后 front 和 rear 都没变，`q.pop(e)` 后 rear 回到头结点。`ClearQueue` 调用的也是这个出队操作，不用再单独修复尾指针。局部变量离开作用域时由 `LinkQueue` 的析构函数完成 DestroyQueue，手工提前释放头结点会造成重复释放。

## 5 循环队列怎样遍历？

初始化用 `CircleQueue q;`，front 和 rear 均为 0。`q.size()` 已经能求队长。遍历时从 front 出发，每次对数组长度取模，到 rear 前停止。

```C++
bool QueueEmpty(const CircleQueue& q){ return q.front==q.rear; }
bool QueueFull(const CircleQueue& q){
    return (q.rear+1)%q.m==q.front;
}
bool GetHead(const CircleQueue& q,int& e){
    if(QueueEmpty(q)) return false;
    e=q.a[q.front];
    return true;
}
void QueueTraverse(const CircleQueue& q,void (*visit)(int)){
    for(int i=q.front;i!=q.rear;i=(i+1)%q.m) visit(q.a[i]);
}
void ClearQueue(CircleQueue& q){ q.front=q.rear=0; }
```

用长度为 6 的数组依次入队 1 到 5，此时队满。出队两次，再入队 6、7：

```text
下标       0  1  2  3  4  5
数组       7  ·  3  4  5  6
              ↑  ↑
            rear front
访问顺序   2 → 3 → 4 → 5 → 0
```

队头是 3，队尾元素是 7，rear 指向的 1 号位置不属于队列。下标 1 还可能保留旧值 2，这不影响判空判满。若用 `i<rear` 作循环条件，连第一个元素也访问不到。

| 操作 | 循环队列 | 链队列 |
| --- | --- | --- |
| 判空、入队、出队、读队头 | \(O(1)\) | \(O(1)\) |
| 求长度、清空 | \(O(1)\) | \(O(n)\)，未保存队长 |
| 遍历 | \(O(n)\) | \(O(n)\) |
| 销毁 | 内嵌数组随对象释放 | 逐个释放结点和头结点，\(O(n)\) |

`queue<int>` 默认也用 deque。队尾插入用 push_back，队头删除用 pop_front，所以还可以写 `queue<int,list<int>>`。vector 没有 pop_front，不能直接作为这种队列的底层容器。queue 同样没有公开迭代器。
