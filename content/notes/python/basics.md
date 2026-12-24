---
title: "Python 基础：类型与流程控制"
weight: 1
date: 2026-09-06T11:10:00+08:00
lastmod: 2026-09-06T11:10:00+08:00
description: "Python 基础：类型与流程控制学习笔记。"
status: learned
---

## 基本数据类型、类型转换和输入输出

### 基本数据类型

| 类型 | 含义 | 示例 |
| --- | --- | --- |
| `int` | 整型 | `1` |
| `float` | 浮点型 | `1.0` |
| `str` | 字符串 | `"hello"` |
| `bool` | 布尔型 | `True` / `False` |

### 类型转换

关键字 + 括号：

```py
int("1")    # 1
float(1)    # 1.0
str(105)    # "105"
bool(0)     # False
```

### print 和 input

`print()` 可以有多个参数，自动用空格分隔，以换行结束：

```py
print("a","b","c")              # a b c
print("a","b","c",sep="-")      # a-b-c
print("Hello",end="!")          # Hello!
```

格式化输出 print-f：

```py
name= "Tom"
score=95.5
print(f"My name is {name},My score is {score}")
print(f"My score is {score:.1f}")
```

`input` 接受用户输入，其返回值一定是字符串，故如果需要用到非字符串数据类型，需要进行数据转换：

```py
height=float(input("Enter your height"))
```

## 条件判断语句if/elif/else

```py
if 条件1:
    pass    # 条件1为True
elif 条件2:
    pass    # 条件2为True且条件1为False
else:
    pass    # 条件1和条件2为False
```

## 循环判断语句for/while/range

### for循环

```py
for 变量 in 可迭代对象:    #循环体
    pass
```

### range

`range()` 生成数字序列，`range(start, stop, step)` 依次是起始、终点、步长（起始和步长可选）：

```py
range(5)          # 0 1 2 3 4
range(2,6)        # 2 3 4 5
range(5,0,-1)     # 5 4 3 2 1
```

### while

```py
while 条件:    #循环体
    pass

break       # 跳出循环
continue    # 进入下一次循环
else        # 循环正常结束且未执行 break 时运行
```

```py
numbers=[1,2,3,4,5]
for i in numbers:
    if i==6:
        print("找到了")
        break
else:
    print("未找到")
```
