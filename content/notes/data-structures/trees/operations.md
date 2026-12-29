---
title: 树和二叉树的基本操作
description: 从找双亲、孩子和兄弟，到插入、删除、遍历和销毁整棵子树。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:48:22+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 树和二叉树的基本操作

## 1 普通树怎样存孩子？

普通树的孩子个数不固定。可以把每个结点的孩子按从左到右的顺序存在一个 vector 中。为了方便找双亲，结点中再加一个 parent 指针。下面约定每个结点只能属于一棵树，结点由 new 创建，操作传入的结点指针必须有效。

```C++
struct TNode{
    char data;
    TNode* parent=nullptr;
    vector<TNode*> children;
};
TNode* InitTree(){ return nullptr; }
TNode* CreateTree(char x){ return new TNode{x}; }
bool TreeEmpty(const TNode* t){ return t==nullptr; }
TNode* Root(TNode* t){ return t; }
bool Value(const TNode* p,char& x){
    if(!p) return false;
    x=p->data;
    return true;
}
bool Assign(TNode* p,char x){
    if(!p) return false;
    p->data=x;
    return true;
}
```

先用 `TNode* t=InitTree()` 建立空树，再用 `t=CreateTree('A')` 创建根。`Root(t)` 取得结点地址，`Value(t,x)` 才把字符 A 取出来。修改结点值只改 data，不会改变它的孩子和双亲。

## 2 双亲、最左孩子和右兄弟

```C++
TNode* Parent(TNode* p){ return p?p->parent:nullptr; }
TNode* LeftChild(TNode* p){
    if(!p || p->children.empty()) return nullptr;
    return p->children.front();
}
TNode* RightSibling(TNode* p){
    TNode* f=Parent(p);
    if(!f) return nullptr;
    auto& a=f->children;
    auto it=find(a.begin(),a.end(),p);
    if(it==a.end() || ++it==a.end()) return nullptr;
    return *it;
}
```

若 A 的孩子依次为 B、C、D，`LeftChild(A)` 是 B，`RightSibling(B)` 是 C。D 已经是最后一个孩子，所以没有右兄弟。找右兄弟时比较结点地址，即使两个孩子同名也不会认错。

## 3 插入和删除第 i 棵子树

插入的对象可以是一整棵树。设 p 原有 k 个孩子，插入位序为 1 到 k+1，删除位序为 1 到 k。这里约定插入成功后，原来单独管理子树的根指针 c 置空，之后由新树负责释放。

```C++
bool InsertChild(TNode* p,int i,TNode*& c){
    if(!p || !c || c->parent || i<1 ||
       size_t(i-1)>p->children.size()) return false;
    for(TNode* q=p;q;q=q->parent)
        if(q==c) return false; // 不能把祖先接到子孙下面
    auto& a=p->children;
    a.insert(a.begin()+(i-1),c);
    c->parent=p;
    c=nullptr;
    return true;
}
void DestroyTree(TNode*& t){
    if(!t) return;
    for(auto& child:t->children) DestroyTree(child);
    delete t;
    t=nullptr;
}
void ClearTree(TNode*& t){ DestroyTree(t); }
bool DeleteChild(TNode* p,int i){
    if(!p || i<1 || size_t(i)>p->children.size()) return false;
    auto& a=p->children;
    TNode* q=a[i-1];
    a.erase(a.begin()+(i-1));
    DestroyTree(q);
    return true;
}
```

删除时为什么不能只写 `a.erase(...)`？vector 里存放的是指针，移走一个指针只会改变孩子表，被指向的结点和它的子孙仍然占用空间。要先记住子树根，再断开联系，最后逐层释放。

ClearTree 和 DestroyTree 都从整棵树的根开始。若要删除内部结点，调用 DeleteChild，让双亲的孩子表也得到更新。

## 4 求深度和遍历

```C++
int TreeDepth(const TNode* t){
    if(!t) return 0;
    int h=0;
    for(auto p:t->children) h=max(h,TreeDepth(p));
    return 1+h;
}
void TraverseTree(const TNode* t,void (*visit)(char)){
    if(!t) return;
    visit(t->data);
    for(auto p:t->children) TraverseTree(p,visit);
}
```

例如先创建根 A，再依次插入 B、D，在第 2 个位置插入 C，最后在 C 下插入 E。

```C++
TNode* ExampleTree(){
    TNode* a=CreateTree('A');
    TNode* b=CreateTree('B');
    TNode* c=CreateTree('C');
    TNode* d=CreateTree('D');
    TNode* e=CreateTree('E');
    InsertChild(a,1,b);
    InsertChild(a,2,d);
    InsertChild(a,2,c);
    InsertChild(a->children[1],1,e);
    return a;
}
```

```text
      A                 A
    / | \              / \
   B  C  D     →      B   D
      |
      E
```

先根遍历为 ABCED，树深为 3。执行 `DeleteChild(a,2)` 后，C、E 一起被释放，D 变成第 2 个孩子，遍历为 ABD，树深变成 2。再执行 `DestroyTree(a)`，a 回到空指针。

设双亲有 k 个孩子，树高为 h，删除的子树有 s 个结点。取双亲和最左孩子为 \(O(1)\)，找右兄弟最坏为 \(O(k)\)。插入时检查祖先并移动孩子指针为 \(O(h+k)\)，删除为 \(O(k+s)\)。求深度、遍历和销毁整棵树均为 \(O(n)\)，递归栈为 \(O(h)\)。

## 5 换成二叉链表

二叉树固定有 left 和 right 两个位置。这里沿用[二叉树的性质](/notes/data-structures/trees/binary/)中的 TreeNode，为方便单独运行，把定义也放在下面。

```C++
struct TreeNode{
    char data;
    TreeNode *left=nullptr,*right=nullptr;
};
TreeNode* InitBiTree(){ return nullptr; }
bool BiTreeEmpty(const TreeNode* t){ return !t; }
TreeNode* Root(TreeNode* t){ return t; }
bool Value(const TreeNode* p,char& x){
    if(!p) return false;
    x=p->data;
    return true;
}
bool Assign(TreeNode* p,char x){
    if(!p) return false;
    p->data=x;
    return true;
}
TreeNode* LeftChild(TreeNode* p){ return p?p->left:nullptr; }
TreeNode* RightChild(TreeNode* p){ return p?p->right:nullptr; }
TreeNode* Parent(TreeNode* t,TreeNode* p){
    if(!t || !p || t==p) return nullptr;
    if(t->left==p || t->right==p) return t;
    TreeNode* q=Parent(t->left,p);
    return q?q:Parent(t->right,p);
}
TreeNode* LeftSibling(TreeNode* t,TreeNode* p){
    TreeNode* f=Parent(t,p);
    return f && f->right==p ? f->left : nullptr;
}
TreeNode* RightSibling(TreeNode* t,TreeNode* p){
    TreeNode* f=Parent(t,p);
    return f && f->left==p ? f->right : nullptr;
}
```

普通二叉链表没有 parent，找双亲要从根开始检查，最坏为 \(O(n)\)。能找到双亲也不代表一定有左兄弟。只有 p 自己是右孩子，并且双亲的左孩子存在，才有左兄弟。

## 6 二叉树的子树插入和删除

课件用 LR 指定方向，0 表示左，1 表示右。约定 c 是另一棵独立的非空二叉树，右子树为空。插入后，被挤下来的旧子树接到 c 的右边。

```C++
bool InsertChild(TreeNode* p,int LR,TreeNode*& c){
    if(!p || !c || c->right || (LR!=0 && LR!=1)) return false;
    TreeNode*& slot=LR==0?p->left:p->right;
    c->right=slot;
    slot=c;
    c=nullptr;
    return true;
}
void DestroyBiTree(TreeNode*& t){
    if(!t) return;
    DestroyBiTree(t->left);
    DestroyBiTree(t->right);
    delete t;
    t=nullptr;
}
void ClearBiTree(TreeNode*& t){ DestroyBiTree(t); }
bool DeleteChild(TreeNode* p,int LR){
    if(!p || (LR!=0 && LR!=1)) return false;
    TreeNode*& slot=LR==0?p->left:p->right;
    if(!slot) return false;
    DestroyBiTree(slot);
    return true;
}
```

```text
   A          A          A
  / \        / \          \
 B   C  →   X   C   →      C
             \
              B
```

执行 `InsertChild(a,0,x)` 时先把 B 接到 X 的右边，再让 A 的左指针指向 X。此后调用 `DeleteChild(a,0)` 会同时删除 X 和 B。已知 p 且两树互不相交时插入只需 \(O(1)\)，删除需要遍历被删子树的全部结点。

这里 `TreeNode*& slot` 是原指针的引用。若写成 `TreeNode* slot`，修改的只是临时变量，删完后双亲仍会指向已经释放的内存。

建树、求深度见[二叉树的建立和重构](/notes/data-structures/trees/build/)，先序、中序、后序及层次遍历见[二叉树的遍历](/notes/data-structures/trees/traversal/)。用同一棵树练习时，可以每插入一次就输出中序序列，看旧子树是否仍然存在。
