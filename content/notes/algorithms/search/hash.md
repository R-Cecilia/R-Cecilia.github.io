---
title: 哈希查找
description: 散列函数、冲突处理、装填因子和探测次数。
keywords: []
weight: 5
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 哈希查找

## 1 从关键字计算地址

散列表（Hash Table）用函数 \(H(key)\) 把关键字映射到表中的位置。设表长为 7，\(H(key)=key\bmod 7\)，则 14 和 28 都映射到 0。不同关键字得到相同地址叫冲突，这些关键字互为同义词。

散列函数要计算简单，地址落在允许范围内，还要尽量分布均匀。选择时要考虑关键字的长度和分布、表长、查找频率及计算成本。

## 2 散列函数的构造

| 方法 | 核心思想 |
| --- | --- |
| 直接定址 | 取 \(ak+b\)，如把 2020 至 2029 年映射到 0 至 9 |
| 数字分析 | 对一批关键字逐位统计，选变化较均匀的数位 |
| 平方取中 | 对关键字平方，再截取中间若干位，让多位参与计算 |
| 折叠法 | 分段后低位对齐相加，或将交替的段反转再加，保留指定位数 |
| 除留余数 | \(H(k)=k\bmod p\)，p 通常选不超过表长 m 且接近 m 的素数 |
| 乘余取整 | \(H(k)=\lfloor m(kA-\lfloor kA\rfloor)\rfloor\)，可取 \(A=(\sqrt5-1)/2\) |
| 基数转换 | 将数字串按另一进制解释，转换后截取若干位 |

例如把 210485 按十三进制解释，得到 \(2\cdot13^5+13^4+4\cdot13^2+8\cdot13+5=771932\)，表长为 10000 时取低四位 1932。字符串还可以用 ELFHash，逐字符左移累加，再将高位折回低位，最后映射到表内。

## 3 开放定址法

发生冲突后，按固定规则在表内寻找下一个位置：
\[
H_i=(H(key)+d_i)\bmod m
\]

- 线性探测依次加 1、2、3……，能遍历全表，但连续占用的位置会越来越长，产生聚集。
- 二次探测依次加 \(1^2,-1^2,2^2,-2^2,\ldots\)，可以缓解连续聚集，但任意表长下未必能访问全部位置。代码里负余数要调整回非负范围。
- 伪随机探测使用可重复生成的增量序列，查找必须重现插入时的顺序。

按 15、14、28、26、56、23 的次序插入上面的表。二次探测时，28 先试 0、1，再到 6。56 依次试 0、1、6、4。

| 地址 | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 线性探测 | 14 | 15 | 28 | 56 | 23 | 26 | 空 |
| 二次探测 | 14 | 15 | 23 | 空 | 56 | 26 | 28 |

二次探测等概率成功时，平均探测次数为 \((1+1+3+1+4+1)/6=11/6\)。线性探测失败时，从 0 到 6 出发分别要检查 7、6、5、4、3、2、1 个位置，初始地址均匀时平均为 4（含最后的空位）。

```C++
// state 为 0 表示从未占用，1 表示有记录，2 表示已删除
int SearchHash(const vector<int>& a,const vector<int>& state,int key){
    int m=a.size();
    if(!m) return -1;
    int h=int((1LL*(key%m)+m)%m);
    for(int i=0;i<m;i++){
        int j=(1LL*h+i)%m;
        if(state[j]==0) break;
        if(state[j]==1 && a[j]==key) return j;
    }
    return -1;
}
```

删除 14 后若直接把 0 号标为空，查 28 就会提前失败。应当标记为已删除，查找继续，插入时可以复用。探测还要有次数上限，避免表满时死循环。

## 4 其他冲突处理方法

1. 再哈希法准备多个散列函数，冲突后换下一个函数计算地址。双散列可用 \(H_1(k)+iH_2(k)\) 对 m 取模，步长应与表长互素。
2. 链地址法让每个位置保存一条链，同义词放在同一条链上。例如 0 号桶保存 14、28、56。查找只遍历对应链，删除时直接断链即可。
3. 公共溢出区把冲突记录集中放入另一张表。先查基本表，不匹配时再查溢出区。

装填因子 \(\alpha=n/m\) 表示记录数和表长之比。开放定址时不超过 1，链地址法可以超过 1。分布均匀、装填因子控制得当时，等值查找平均可达 \(O(1)\)，严重聚集时可能退化为 \(O(n)\)。散列表要预留空间，也不方便按关键字顺序做范围查询。

## 5 开放定址表的插入与删除

沿用第 3 节的 SearchHash。初始化时分配相同长度的 a 和 state，state 全为 0。约定关键字不重复，插入时遇到已删除位置先记下来，不能立刻写入。

```C++
bool InsertHash(vector<int>& a,vector<int>& state,int key){
    int m=a.size();
    if(!m) return false;
    int h=int((1LL*(key%m)+m)%m),first=-1;
    for(int i=0;i<m;i++){
        int j=(1LL*h+i)%m;
        if(state[j]==1 && a[j]==key) return false;
        if(state[j]!=1 && first==-1) first=j;
        if(state[j]==0) break;
    }
    if(first==-1) return false;
    a[first]=key;
    state[first]=1;
    return true;
}
bool DeleteHash(const vector<int>& a,vector<int>& state,int key){
    int i=SearchHash(a,state,key);
    if(i==-1) return false;
    state[i]=2;
    return true;
}
```

例如表长为 7，依次插入 14、21、28，它们分别占用 0、1、2。删除 21 后，若插入 28 时一到 1 就写入，就会出现两个 28。要继续查到下标 2，发现已有相同关键字。若插入的是 35，探测到 3 号空位后才确定没有重复，再回填 1 号位置。

线性探测最多检查 m 个位置。二次探测则可能有空位也插不进去。表长为 5，先放入 0、4、1，再放 5，从 0 出发尝试 \(\pm1^2,\pm2^2,\ldots\) 只能到 0、1、4，始终访问不到 2、3。

## 6 链地址法怎样修改？

```C++
struct ChainHash{
    vector<list<int>> bucket;
    explicit ChainHash(int m):bucket(m){} // m>0
    int index(int x) const{
        int m=bucket.size();
        return int((1LL*(x%m)+m)%m);
    }
    bool contains(int x) const{
        const auto& b=bucket[index(x)];
        return find(b.begin(),b.end(),x)!=b.end();
    }
    bool insert(int x){
        if(contains(x)) return false;
        bucket[index(x)].push_front(x);
        return true;
    }
    bool erase(int x){
        auto& b=bucket[index(x)];
        auto p=find(b.begin(),b.end(),x);
        if(p==b.end()) return false;
        b.erase(p);
        return true;
    }
};
```

同样删掉 21，桶内剩下 28 和 14，中间没有探测路径需要维护，所以无需已删除标志。若桶内有 k 个元素，查找、查重插入和删除最坏为 \(O(k+1)\)。若已知结点迭代器，单独执行链表删除只需 \(O(1)\)。
