---
title: 赫夫曼树和赫夫曼编码
description: 用带权路径长度比较判定树和前缀编码。
keywords: []
weight: 4
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:13:07+08:00'
relations: ["/notes/algorithms/greedy/principles/"]
---
# 赫夫曼树和赫夫曼编码

## 1 路径长度

路径长度按经过的边数计算，根到自己的路径长度是 0。树的路径长度 PL 是根到所有结点的路径长度之和。把结点尽量放在靠上的层，n 个结点的二叉树能达到的最小值为
\[
PL_{\min}=\sum_{i=1}^{n}\lfloor\log_2 i\rfloor
\]

把二叉树的空指针补成外部结点，就得到扩充二叉树。若只给叶子赋权，叶子 i 的权值是 \(w_i\)，到根的距离是 \(l_i\)，则带权路径长度为
\[
WPL=\sum_{i=1}^n w_i l_i
\]
给定一组叶子权值，WPL 最小的二叉树叫赫夫曼树（Huffman Tree），也叫哈夫曼树或最优二叉树。

## 2 赫夫曼算法

开始时每个权值单独构成一棵树。每次选根权值最小的两棵树作为左右子树，新根的权值是二者之和。把新树放回，直到只剩一棵树。

例如 C、A、S、T 的权值分别为 2、7、4、5。

| 次数 | 合并 | 剩余权值 |
| --- | --- | --- |
| 1 | 2 + 4 = 6 | 5，6，7 |
| 2 | 5 + 6 = 11 | 7，11 |
| 3 | 7 + 11 = 18 | 18 |

每合并一次，两棵树的叶子深度都增加 1，WPL 增量正好是新根的权值。所以最后的 WPL 可以直接算成 \(6+11+18=35\)。

为什么选最小的两个？最深处可以找到一对兄弟叶子。把两个最小权值交换到那里不会增加代价。将这对兄弟缩成一个权值为两者之和的叶子，剩下的仍是同类问题。

## 3 建树和编码

n 个叶子经过 \(n-1\) 次合并，总共需要 \(2n-1\) 个结点。前 n 个存叶子，其余依次存新根。用最小堆取出两棵最轻的树。

```C++
vector<string> Huffman(const vector<int>& w){
    int n=w.size();
    if(!n) return {};
    if(n==1) return {"0"};
    struct Node{ int parent=-1,left=-1,right=-1; };
    vector<Node> tree(2*n-1);
    using Item=pair<long long,int>;
    priority_queue<Item,vector<Item>,greater<Item>> q;
    for(int i=0;i<n;i++) q.push({w[i],i});
    for(int i=n;i<2*n-1;i++){
        auto [a,x]=q.top(); q.pop();
        auto [b,y]=q.top(); q.pop();
        tree[i].left=x; tree[i].right=y;
        tree[x].parent=tree[y].parent=i;
        q.push({a+b,i});
    }
    vector<string> code(n);
    for(int i=0;i<n;i++){
        int c=i;
        while(tree[c].parent!=-1){
            int p=tree[c].parent;
            code[i]+=tree[p].left==c?'0':'1';
            c=p;
        }
        reverse(code[i].begin(),code[i].end());
    }
    return code;
}
```

逐轮扫描尚无双亲的结点选两个最小值，建树为 \(O(n^2)\)，使用堆为 \(O(n\log n)\)。生成全部编码还需要与总码长成正比的时间。

左边记 0，右边记 1，得到 A 为 `0`，T 为 `10`，C 为 `110`，S 为 `111`。从叶子往上找时顺序相反，所以代码最后要逆置。

所有字符都在叶子上，任何一个编码都不会是另一个编码的前缀，这叫**前缀编码**。解码从根出发，读到 0 往左、1 往右，到叶子就输出字符并回到根。例如 `010110` 解出 ATC。等长编码需要 \(18\times2=36\) 位，变长编码只需 35 位。

## 4 判定树

如果一次判定有两个结果，叶子代表最终类别，用出现概率作为权值，WPL 就是平均判定次数。课件中五个成绩等级的频数为 5、15、40、30、10，依次合并得到 15、30、60、100，平均判定次数为 \(205/100=2.05\)。这里允许直接判断是否属于某一类；若只能按分数阈值比较，还要保证叶子的顺序。
