---
title: 栈的应用
description: 数制转换、行编辑、中缀表达式求值和后缀表达式。
keywords: []
weight: 2
status: learned
draft: false
date: '2026-12-26T14:13:07+08:00'
lastmod: '2026-12-26T14:48:22+08:00'
---
# 栈的应用

## 1 数制转换

把十进制的 13 转成二进制，反复除以 2，余数依次是 1、0、1、1。第一个余数对应最低位，所以要倒过来读，得到 1101。

```C++
string Convert(unsigned n,int base){
    if(base<2 || base>16) return "";
    stack<char> s;
    do{
        s.push("0123456789ABCDEF"[n%base]);
        n/=base;
    }while(n);
    string ans;
    while(!s.empty()){
        ans+=s.top();
        s.pop();
    }
    return ans;
}
```

使用 do ... while 是为了让 0 也能输出一位。

## 2 行编辑

把一行看成一个字符栈。普通字符进栈，`#` 表示退格，`@` 表示清空当前行，换行时从栈底到栈顶输出并清空。比如 `ab#c@de#f` 最终只留下 `df`。用 string 模拟时，分别对应 `push_back`、非空时 `pop_back` 和 `clear`。

## 3 表达式求值

同一个表达式有三种写法：

| 表达式 | 写法 |
| --- | --- |
| 前缀 | `* 3 - 7 2` |
| 中缀 | `3*(7-2)` |
| 后缀 | `3 7 2 - *` |

中缀表达式使用两个栈。OPND 保存操作数，OPTR 保存运算符。先在 OPTR 放一个结束标记 `#`，输入末尾也补一个 `#`。

比较栈顶运算符和当前读入的运算符：

1. 栈顶优先级低，当前运算符入栈，继续读下一个符号。左括号入栈后阻隔外面的运算。
2. 栈顶优先级高，弹出运算符，再依次弹出右操作数 b 和左操作数 a，将 `a op b` 压回。**这时还不能读下一个符号**。
3. 遇到配对的左右括号就消去这对括号。两个结束标记相遇时结束。

乘除高于加减，同级的四则运算先算左边，所以遇到同级也先弹栈。这里的“相等”专指括号或结束标记配对。括号不匹配、操作数不足或除数为 0 都要报错。

以 `3*(7-2)#` 为例，栈顶写在右侧：

| 已处理的内容 | OPND | OPTR |
| --- | --- | --- |
| `3*` | 3 | `# *` |
| `3*(7-2` | 3 7 2 | `# * ( -` |
| 读到右括号，先算减法 | 3 5 | `# * (` |
| 消去括号 | 3 5 | `# *` |
| 读到结束标记，算乘法 | 15 | `#` |

如果要转换成后缀表达式，遇到数字就输出，原来执行运算的地方改为输出弹出的运算符。后缀求值只需要一个操作数栈，遇到运算符就直接取两个数计算。每个符号至多进出栈一次，时间为 \(O(n)\)。

## 4 行编辑程序

读一行数据时，一个容易忽略的问题是，最后输出的顺序应当与输入顺序一致。从栈顶逐个弹出会把一行颠倒，因此这里用字符串尾部作栈顶，处理完直接返回字符串。

```C++
string EditLine(const string& line){
    string s;
    for(char ch:line){
        if(ch=='#'){
            if(!s.empty()) s.pop_back();
        }else if(ch=='@') s.clear();
        else s.push_back(ch);
    }
    return s;
}
```

逐行用 `getline` 读取，再调用 EditLine，退格就不会删到上一行。每个普通字符至多被放入一次、删去一次，处理长度为 n 的一行需要 \(O(n)\) 时间。

## 5 算符优先关系表

行是 OPTR 栈顶，列是当前输入。表中“乘”对应代码里的星号。小于表示压入，大于表示先计算，等于表示消去一对符号，× 表示非法。注意栈内左括号和输入左括号的地位不同。

| 栈顶＼输入 | + | − | 乘 | / | ( | ) | # |
| --- | --- | --- | --- | --- | --- | --- | --- |
| + | ＞ | ＞ | ＜ | ＜ | ＜ | ＞ | ＞ |
| − | ＞ | ＞ | ＜ | ＜ | ＜ | ＞ | ＞ |
| 乘 | ＞ | ＞ | ＞ | ＞ | ＜ | ＞ | ＞ |
| / | ＞ | ＞ | ＞ | ＞ | ＜ | ＞ | ＞ |
| ( | ＜ | ＜ | ＜ | ＜ | ＜ | ＝ | × |
| ) | × | × | × | × | × | × | × |
| # | ＜ | ＜ | ＜ | ＜ | ＜ | × | ＝ |

正常执行时右括号不会入栈，表中这一行不可达。下面用优先级函数和括号判断实现这张表。输入不带结束符，支持多位非负整数字面量、空格和二元四则运算，除法按 C++ 整数除法处理。假设中间值在 long long 范围内，不处理一元负号。

```C++
int Priority(char c){
    if(c=='+' || c=='-') return 1;
    if(c=='*' || c=='/') return 2;
    return 0;
}
bool Evaluate(string s,long long& result){
    if(s.find('#')!=string::npos) return false;
    s+='#';
    stack<long long> num;
    stack<char> op;
    op.push('#');
    bool needNumber=true;
    size_t i=0;
    while(i<s.size()){
        char c=s[i];
        if(c==' '){ ++i; continue; }
        if(needNumber){
            if(c=='('){ op.push(c); ++i; continue; }
            if(c<'0' || c>'9') return false;
            long long v=0;
            while(s[i]>='0' && s[i]<='9')
                v=v*10+(s[i++]-'0');
            num.push(v);
            needNumber=false;
            continue;
        }
        if(!Priority(c) && c!=')' && c!='#') return false;
        char t=op.top();
        if(t=='#' && c=='#'){
            if(num.size()!=1) return false;
            result=num.top();
            return true;
        }
        if(t=='(' && c==')'){ op.pop(); ++i; continue; }
        if((t=='#' && c==')') || (t=='(' && c=='#')) return false;
        if(Priority(t)<Priority(c)){
            op.push(c);
            ++i;
            needNumber=true;
        }else{
            if(num.size()<2) return false;
            op.pop();
            long long b=num.top(); num.pop();
            long long a=num.top(); num.pop();
            if(t=='/' && b==0) return false;
            if(t=='+') num.push(a+b);
            if(t=='-') num.push(a-b);
            if(t=='*') num.push(a*b);
            if(t=='/') num.push(a/b);
            // i 保持不变，仍然比较当前输入
        }
    }
    return false;
}
```

例如 `12-2*3-1`，读到第二个减号时先算 \(2\times3=6\)。当前符号仍为减号，栈顶也变成减号，同级左结合，要再算 \(12-6=6\)。这时才把新的减号压栈，结果为 5。若每次计算后都读入新符号，第二个减号就会丢失。

`needNumber` 负责检查两类错误。需要操作数却碰到右括号时，例如 `()`，返回失败。读完数字后又出现左括号或另一个数字，例如 `2(3)` 或 `2 3`，也返回失败。两个栈合起来最坏占用 \(O(n)\) 空间。
