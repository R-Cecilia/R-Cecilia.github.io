---
title: 堆串的基本操作
description: 用 HString 实现赋值、复制、比较、连接、取子串、插入、删除、定位和替换。
keywords: []
weight: 3
status: learned
draft: false
date: '2026-12-26T14:48:22+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 堆串的基本操作

前面用 string 演示了串插入。现在去掉 string 帮我们做的空间管理，只保留一个指向字符区的指针和一个串长，看看每次操作要修改哪些内容。

## 1 初始化、判空、求长和清空

```C++
struct HString{
    char* ch=nullptr;
    int length=0;
    HString()=default;
    HString(const HString&)=delete;
    HString& operator=(const HString&)=delete;
    void reset(){
        delete[] ch;
        ch=nullptr;
        length=0;
    }
    ~HString(){ reset(); }
};
bool StrEmpty(const HString& s){ return s.length==0; }
int StrLength(const HString& s){ return s.length; }
void ClearString(HString& s){ s.reset(); }
void DestroyString(HString& s){ s.reset(); }
```

`HString s;` 得到空串。串长为 n 时只申请 n 个字符的位置，末尾没有额外的结束符。不能用 `strlen(s.ch)` 求长度，也不能直接用 `cout<<s.ch` 输出。可以从下标 0 到 n−1 逐个输出。

这里没有额外的头结点，清空和销毁释放的是同一块字符区。清空后还可以重新赋值。对象离开作用域时析构函数也会回收空间，已置空的指针可以安全地再次执行 `delete[]`。禁止直接复制指针，复制串值用下面的 StrCopy。

## 2 赋值和复制

先申请新空间、复制，再释放原来的字符区。这样即使源串和目标串是同一个对象，读取时原来的字符仍在。

```C++
void Commit(HString& s,char* p,int n){
    ClearString(s);
    s.ch=p;
    s.length=n;
}
void AssignChars(HString& s,const char* src,int n){
    char* p=n ? new char[n] : nullptr;
    for(int i=0;i<n;i++) p[i]=src[i];
    Commit(s,p,n);
}
bool StrAssign(HString& s,const char* chars){
    if(!chars) return false;
    int n=0;
    while(chars[n]) ++n;
    AssignChars(s,chars,n);
    return true;
}
void StrCopy(HString& t,const HString& s){
    AssignChars(t,s.ch,s.length);
}
```

`StrAssign(s,"abc")` 读到结束符时停止，`StrCopy(t,s)` 直接使用 s 的长度。之后改动 s 不会影响 t。下文假设串长及运算后的新长度都在 int 范围内，申请失败时由 new 抛出异常。

## 3 比较、连接、取子串

```C++
int StrCompare(const HString& a,const HString& b){
    for(int i=0;i<min(a.length,b.length);i++){
        int d=(unsigned char)a.ch[i]-(unsigned char)b.ch[i];
        if(d) return d;
    }
    return a.length-b.length;
}
void Concat(HString& t,const HString& a,const HString& b){
    int n=a.length+b.length;
    char* p=n ? new char[n] : nullptr;
    for(int i=0;i<a.length;i++) p[i]=a.ch[i];
    for(int j=0;j<b.length;j++) p[a.length+j]=b.ch[j];
    Commit(t,p,n);
}
bool SubString(HString& t,const HString& s,int pos,int len){
    if(pos<1 || pos>s.length || len<0 || len>s.length-pos+1)
        return false;
    AssignChars(t,s.ch+pos-1,len);
    return true;
}
```

比较 `ab` 和 `abc` 时，前两个字符相同，最后返回 \(2-3=-1\)。比较结果只看符号。连接时 b 的第一个字符应放在下标 `a.length`。

取子串沿用课件的约定，起始位置必须在原串内，长度可以为 0。例如 `SubString(s,s,2,3)` 把 `abcde` 变成 `bcd`。此后从第 3 位取长度 2 就会越界，返回 false 并保留原值。

## 4 插入和删除

可以把插入、删除看成同一个操作。保留前面 k 个字符，跳过 len 个字符，补入新串，再复制剩余部分。

```C++
bool Splice(HString& s,int pos,int len,const HString& t){
    if(pos<1 || pos-1>s.length || len<0) return false;
    int k=pos-1;
    if(len>s.length-k) return false;
    int n=s.length-len+t.length;
    char* p=n ? new char[n] : nullptr;
    int j=0;
    for(int i=0;i<k;i++) p[j++]=s.ch[i];
    for(int i=0;i<t.length;i++) p[j++]=t.ch[i];
    for(int i=k+len;i<s.length;i++) p[j++]=s.ch[i];
    Commit(s,p,n);
    return true;
}
bool StrInsert(HString& s,int pos,const HString& t){
    return Splice(s,pos,0,t);
}
bool StrDelete(HString& s,int pos,int len){
    HString empty;
    return Splice(s,pos,len,empty);
}
```

例：在 `abcde` 第 3 位插入 `XY`，依次复制 `ab`、`XY`、`cde`。再从第 3 位删除两个字符，保留 `ab` 和 `cde`，中间补空串，恢复为 `abcde`。

插入允许 `pos=n+1`，表示追加。删除若从这个位置开始，只能删 0 个字符。和原地后移相比，另开空间的写法还可以处理 `StrInsert(s,2,s)`，不会覆盖尚未读完的字符。

## 5 定位和替换

```C++
int Index(const HString& s,const HString& t,int pos){
    if(pos<1 || pos-1>s.length) return 0;
    if(!t.length) return pos;
    for(int i=pos-1;i<=s.length-t.length;i++){
        int j=0;
        while(j<t.length && s.ch[i+j]==t.ch[j]) ++j;
        if(j==t.length) return i+1;
    }
    return 0;
}
bool Replace(HString& s,const HString& t,const HString& v){
    if(StrEmpty(t)) return false;
    HString work;
    StrCopy(work,s);
    int pos=1;
    while(true){
        int i=Index(work,t,pos);
        if(!i) break;
        Splice(work,i,t.length,v);
        pos=i+v.length;
    }
    swap(s.ch,work.ch);
    swap(s.length,work.length);
    return true;
}
```

Index 返回第一次匹配的位序，查找失败返回 0。Replace 从左向右替换互不重叠的匹配。工作串和原串分开，这样 t 或 v 即使引用 s，匹配规则也不会中途改变。

例如将 `aaaa` 中的 `aa` 替换成 `aaa`。第一次得到 5 个 a，下一次从第 4 位继续，最后得到 6 个 a。若每次都从头找，刚换进去的 `aaa` 又含有 `aa`，会反复替换。替换成空串时从原位置继续，因为后面的字符已经移到了这里。

## 6 连续操作

| 调用 | 结果 |
| --- | --- |
| `StrAssign(s,"ababa")` | s 为 ababa |
| `StrAssign(t,"ba")` | t 为 ba |
| `Index(s,t,2)` | 返回 2，s 不变 |
| `StrAssign(v,"X")`，再调用 `Replace(s,t,v)` | s 为 aXX |
| `StrCopy(t,s)`，再调用 `StrDelete(s,1,3)` | s 为空，t 仍为 aXX |
| `Concat(s,t,t)` | s 为 aXXaXX |

设主串长 n，另一串长 m。判空和求长为 \(O(1)\)，复制为 \(O(n)\)，比较最多检查 \(\min(n,m)\) 对字符，取子串与取出的长度成正比。连接、插入需要 \(O(n+m)\)，删除最坏 \(O(n)\)。朴素定位最坏 \(O(nm)\)。上面的替换每次都重建工作串，若替换 r 次、过程中最大串长为 L，仅搬移字符就可能需要 \(O(rL)\)。要减少搬移，可以先记录各个匹配位置，再一次分配结果空间。

这里一个 char 代表一个字节，示例均使用单字节字符。直接按字节截取 UTF-8 中文可能截断一个字符。
