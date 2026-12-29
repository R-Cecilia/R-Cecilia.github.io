---
title: 线性表的合并和一元多项式相加
description: 比较集合求并、有序归并与同类项合并的区别。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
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

顺序表用 i、j 分别指向两个表中还没处理的第一个元素，每次把较小的复制到新表，最后复制另一表的剩余部分。顺序表要先保证结果表能装下两张表的全部元素。下面的 c 是独立的固定容量顺序表，写入前先判容量，失败时 c 保持原值。

```C++
bool MergeList(const SqList& a,const SqList& b,SqList& c){
    if(&c==&a || &c==&b || a.length+b.length>100) return false;
    int i=0,j=0,k=0;
    while(i<a.length && j<b.length){
        if(a.elem[i]<=b.elem[j]) c.elem[k++]=a.elem[i++];
        else c.elem[k++]=b.elem[j++];
    }
    while(i<a.length) c.elem[k++]=a.elem[i++];
    while(j<b.length) c.elem[k++]=b.elem[j++];
    c.length=k;
    return true;
}
```

若两边都是 4，先复制 a 的 4，b 的下标不动。这样保留两个 4 和原来的相对顺序。结果表占用与两表总长成正比的空间。下面换成[单链表](/notes/data-structures/linear/linked/)里的 Node，可以直接改指针，连结点都不需要重新创建。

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

## 4 从无序输入创建多项式

上面的 Add 要求输入已经按指数排好，且每个指数只出现一次。如果输入的是 \((3,2),(5,0),(-3,2),(4,1)\)，建表时该怎么处理？

每读一项先查找。若找到同指数项，返回该项；若没找到，返回插入位置的前驱。下面额外保留前驱 pre，便于系数相抵时直接删除。

```C++
bool LocateElemP(Term* h,int e,Term*& q,Term*& pre){
    pre=h;
    while(pre->next && pre->next->expn<e) pre=pre->next;
    if(pre->next && pre->next->expn==e){
        q=pre->next;
        return true;
    }
    q=pre;
    return false;
}
void OrderInsertMerge(Term* h,int c,int e){
    if(!c) return;
    Term *q,*pre;
    if(!LocateElemP(h,e,q,pre)){
        q->next=new Term{c,e,q->next};
    }else{
        q->coef+=c;
        if(q->coef==0){
            pre->next=q->next;
            delete q;
        }
    }
}
Term* CreatePolyn(const vector<pair<int,int>>& a){
    Term* h=new Term{0,0,nullptr};
    for(auto [c,e]:a) OrderInsertMerge(h,c,e);
    return h;
}
```

| 读入 | 处理 | 结果 |
| --- | --- | --- |
| (3,2) | 空表，在头结点后插入 | \(3x^2\) |
| (5,0) | 指数更小，插在最前面 | \(5+3x^2\) |
| (−3,2) | 和已有二次项抵消 | \(5\) |
| (4,1) | 追加到尾部 | \(5+4x\) |

每次从表头重新找，读入 n 项最坏要 \(O(n^2)\)。若输入本来就按指数严格递增，可以保留尾指针，降到 \(O(n)\)。

## 5 输出、相减、相乘和释放

注意这一节的参数都是头结点。上面第 3 节的 Add 则接收两个首元结点，调用时写 `Add(a->next,b->next)`。

```C++
void PrintPolyn(const Term* h){
    if(!h->next) cout<<0;
    for(auto p=h->next;p;p=p->next){
        if(p!=h->next && p->coef>0) cout<<'+';
        cout<<p->coef;
        if(p->expn!=0) cout<<"x";
        if(p->expn!=0 && p->expn!=1) cout<<"^"<<p->expn;
    }
}
void DestroyPolyn(Term*& h){
    while(h){
        Term* p=h;
        h=h->next;
        delete p;
    }
}
Term* SubtractPolyn(const Term* a,const Term* b){
    Term* neg=new Term{0,0,nullptr};
    Term* tail=neg;
    for(auto p=b->next;p;p=p->next)
        tail=tail->next=new Term{-p->coef,p->expn,nullptr};
    Term* result=Add(a->next,neg->next);
    DestroyPolyn(neg);
    return result;
}
Term* MultiplyPolyn(const Term* a,const Term* b){
    Term* h=new Term{0,0,nullptr};
    for(auto p=a->next;p;p=p->next)
        for(auto q=b->next;q;q=q->next)
            OrderInsertMerge(h,p->coef*q->coef,p->expn+q->expn);
    return h;
}
```

例如 \((1+x)(1-x)\) 产生常数项 1、一次项 −1 和 1、二次项 −1。两个一次项相消，最后只剩 \(1-x^2\)。减法和加法同为 \(O(m+n)\)。乘法会产生 mn 个乘积，若中间表最多有 r 项，逐项有序插入最坏需 \(O(mn(r+1))\)。这里用整数便于判断相消，假设运算结果在 int 范围内。
