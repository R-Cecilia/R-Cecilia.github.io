---
title: 线性表的合并和一元多项式相加
description: 比较集合求并、有序归并与同类项合并的区别。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
---
# 线性表的合并和一元多项式相加

## 1 集合求并

假设 \(A=(2,4,6)\)，\(B=(3,4,7)\)。把 B 中 A 没有的元素依次追加到 A，得到 \((2,4,6,3,7)\)。集合求并时 4 只保留一次。

```C++
void UnionList(vector<int>& a,const vector<int>& b){
    for(int x:b)
        if(find(a.begin(),a.end(),x)==a.end())
            a.push_back(x);
}
```

链表也可以从头查找，没找到时用尾指针追加。若两表原来内部均无重复，查原 A 就够了，顺序查找共需 \(O(mn)\) 时间；上面的写法还会扫描已追加的部分。

## 2 合并两个非递减有序表

这里要求保留所有元素。刚才的例子应该得到 \((2,3,4,4,6,7)\)。

顺序表用 i、j 分别指向两个表中还没处理的第一个元素，每次把较小的复制到新表，最后复制另一表的剩余部分。链表可以直接改指针，连结点都不需要重新创建。

```C++
// a、b 都带头结点，结果放回 a，b 留作空表
void Merge(Node* a,Node* b){
    Node *p=a->next,*q=b->next,*tail=a;
    b->next=nullptr;
    while(p && q){
        if(p->data<=q->data){
            tail->next=p;
            p=p->next;
        }else{
            tail->next=q;
            q=q->next;
        }
        tail=tail->next;
    }
    tail->next=p?p:q;
}
```

时间复杂度为 \(O(m+n)\)，链表就地合并的辅助空间为 \(O(1)\)。如果只插入一个 x，找第一个大于 x 的结点，把 x 插在它前面即可。

## 3 一元多项式

\(P(x)=5+2x^{1000}\) 若按指数作为下标，需要 1001 个位置，其中只有两个系数非零。改用按指数递增的结点，只要存 \((5,0),(2,1000)\) 两项。

创建时逐项读入系数和指数，找到第一个指数不小于新项的位置。指数相等就合并系数，结果为 0 时删除该项。零多项式对应空表。

```C++
struct Term{
    int coef,expn;
    Term* next;
};

// p、q 从首元开始，另建一个带头结点的结果表
Term* Add(const Term* p,const Term* q){
    Term* h=new Term{0,0,nullptr};
    Term* tail=h;
    while(p || q){
        int c,e;
        if(!q || (p && p->expn<q->expn)){
            c=p->coef; e=p->expn; p=p->next;
        }else if(!p || q->expn<p->expn){
            c=q->coef; e=q->expn; q=q->next;
        }else{
            c=p->coef+q->coef; e=p->expn;
            p=p->next; q=q->next;
        }
        if(c!=0) tail=tail->next=new Term{c,e,nullptr};
    }
    return h;
}
```

例如 \((3+2x^2+5x^4)+(x-2x^2)=3+x+5x^4\)。遇到两个二次项时，两个指针都要向后走，但结果表不增加结点。

有序相加只需 \(O(m+n)\)。减法可以先把第二个表的系数取反，乘法则把每对项的系数相乘、指数相加，再按指数合并。
