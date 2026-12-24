---
title: Shell
weight: 1
description: GUI terminal Shell a program language
keywords: []
status: learned
draft: false
date: '2026-12-15T12:20:34+08:00'
lastmod: '2026-12-15T19:22:57+08:00'
---


GUI terminal
Shell a program language

Bash

## 1.1 基本的系统操作

echo 输出你输入的内容
反义符 \ 不要当作特殊字符处理

man 获取程序的使用手册

cd 允许你在文件系统中切换当前所在的位置
absolute path
realtive path -> 斜杠/
dot. -> 当前目录
dot-dot.. -> 父目录
/ 按/解析，一步一步进行

Tab 自动补全 all positable options

PATH enviroment variable 环境变量 Shell在PATH中搜索程序并运行
shell disvover -> run particular program

which 遍历列表，打印出首次找到指定程序位置的程序

## 1.2 基本的文本/文件操作

ls -> list all contents of a directory

cat ->print a content of a flie

sort -> receive input and print content in sorted order

uniq -> print unique content (eliminate lines)

head -> print the first n lines of a flie

tail -> print from the end of the file

grep -> file searcher/directories 搜索内容 搜索的文件或者列表

sed -> line editor

find -> find files 递归式搜索

rm -> remove file

Control C ->跳过or结束正在运行的程序

awk -> parse file -> split a file by whitespace and by lines

| pipe character -> 运行左侧程序，得到的输出作为右侧程序的输入

Bash支持条件判断、循环

test 测试

将长命令写成文件运行 \*.sh

chmod -> change the mode permission of a file
r(read) w(write) x(executable)



## 1.3 Shell 不只是命令输入框：终端、Shell 与进程

我一开始容易把“黑窗口”、Shell 和 Bash 混为一谈，实际它们分别负责不同的事情：

- **终端模拟器**负责窗口、字体、键盘输入和屏幕输出，例如 GNOME Terminal、iTerm2、Windows Terminal。
- **Shell**是运行在终端里的命令解释器，同时也是一种编程语言，负责解析命令、展开变量、建立管道并启动程序。
- **Bash**只是 Shell 的一种实现；此外还有 Zsh、Fish，以及更注重跨平台脚本兼容性的 POSIX `sh`。

终端本身通常不会理解 `cd`、管道或重定向。它更像输入输出设备，真正组织命令执行的是 Shell。

执行外部程序时，Shell 通常会创建子进程，再由子进程加载目标程序。可以用下面的命令观察当前 Shell 及其子 Shell 的进程号：

```bash
echo "$$"
bash -c 'echo "child shell: $$"'
ps -o pid,ppid,comm -p "$$"
```

这也解释了为什么 `cd`、`export`、`umask` 等通常是 **Shell 内建命令**：它们需要修改当前 Shell 的状态。如果把 `cd` 实现成普通外部程序，那么改变的只会是子进程的目录，子进程退出后，当前 Shell 仍然留在原处。

```bash
type cd
type -a ls
command -v python3
```

`type -a` 还能显示别名、函数、内建命令以及 PATH 中的多个同名程序，比只查询可执行文件更适合排查“实际执行的到底是哪一个”。

### PATH 与环境继承

PATH 是由冒号分隔的目录列表，Shell 按顺序搜索不含斜杠的命令名。这里有两个容易忽略的点：

1. **环境变量会被子进程继承**：`export EDITOR=vim` 会影响之后启动的程序，而普通 Shell 变量不一定进入子进程环境。
2. **修改通常只影响当前进程及其后代**：在脚本里修改 PATH，不会反过来修改启动脚本的父 Shell。

```bash
export PATH="$HOME/.local/bin:$PATH"   # 让自己的工具优先
EDITOR=vim some-command                # 只给这一次命令设置环境变量
```

不建议为了图方便把当前目录 `.` 放进 PATH，尤其不要放在最前面，否则进入不可信目录后，可能误执行其中的 `ls`、`python` 等同名程序。运行当前目录中的脚本时，明确写 `./script.sh` 更安全。

另外，登录 Shell、交互式 Shell 和脚本使用的非交互 Shell，读取的配置文件并不完全相同。Bash 中常见的 `~/.bashrc`、`~/.bash_profile` 不能简单理解为“每次启动都会全部执行”。因此，脚本不应该依赖交互环境里定义的别名、函数或 PATH 偶然状态。

## 1.4 命令执行前，Shell 已经做了很多处理

Shell 并不是简单地“按空格切开字符串，然后启动程序”。引号、变量展开、命令替换、通配符展开、管道和重定向都会影响最终参数。

### 引号决定参数边界

```bash
file="report final.txt"

printf '<%s>\n' $file       # 可能被拆成两个参数
printf '<%s>\n' "$file"     # 保留为一个参数
```

我的默认习惯是：**把变量当作参数传递时先写成 `"$var"`，只有明确需要分词或通配符展开时才去掉引号。** 尤其不要假设文件名没有空格、制表符或以 `-` 开头。

```bash
touch ./-notes.txt
rm -- ./-notes.txt     # -- 表示后面的内容不再被解析为选项
```

### 通配符通常由 Shell 展开，而不是由程序展开

```bash
printf '%s\n' *.log
```

如果当前目录存在 `a.log` 和 `b.log`，程序实际收到的可能是 `a.log b.log`，而不是字面量 `*.log`。所以下面这条命令中的引号很重要：

```bash
find . -type f -name '*.log'
```

这里需要让 `find` 自己收到模式 `*.log`；如果提前被当前 Shell 展开，搜索语义就可能改变。

命令替换优先使用 `$(...)`，它容易嵌套，也比反引号清晰：

```bash
today=$(date +%F)
printf 'backup-%s.tar.gz\n' "$today"
```

还要注意，默认情况下通配符没有匹配项时，Bash 可能把原来的模式直接传给程序，而不是得到“空列表”。遍历文件时可以先检查结果是否存在，避免误处理一个字面量 `*.log`。

## 1.5 管道与重定向的本质：连接文件描述符

每个 Unix 风格进程通常从三个标准文件描述符开始：

| 文件描述符 | 名称 | 默认用途 |
|---|---|---|
| 0 | stdin | 标准输入 |
| 1 | stdout | 正常输出 |
| 2 | stderr | 错误与诊断信息 |

**管道只默认连接左侧的 stdout 和右侧的 stdin，stderr 不会自动进入管道。**

```bash
grep -R 'ERROR' ./logs 2>grep-errors.log |
  awk '{count[$1]++} END {for (k in count) print count[k], k}'
```

这样能避免错误信息混入统计结果，同时又不会把错误悄悄丢弃。

重定向的顺序也很重要：

```bash
command >output.log 2>&1
```

它表示先把 stdout 指向文件，再让 stderr 指向“当前 stdout 所在的位置”，因此两类输出都会进入 `output.log`。而下面的写法并不等价：

```bash
command 2>&1 >output.log
```

此时 stderr 先复制了原来的 stdout，之后只有 stdout 被改到文件，stderr 仍可能显示在终端。

管道中的程序通常是**并发运行**的，并不是左边完整执行完、保存全部结果后再运行右边。数据通过管道缓冲区持续传递，这既节省内存，也允许多个阶段同时处理大文件。如果右侧提前退出，左侧继续写入时可能收到 `SIGPIPE`，所以某些看似“异常”的非零退出状态，其实只是下游停止了读取。

需要同时查看和保存输出时，可以使用 `tee`：

```bash
make 2>&1 | tee build.log
```

不过 `make` 的输出经过管道后可能不再认为自己面向终端，从而改变颜色或进度显示，这是排查构建日志时值得留意的一点。

## 1.6 退出状态、信号与脚本可靠性

Shell 用退出状态表达命令结果：**0 表示成功，非 0 表示失败。** 具体非零数值的含义由程序自己约定，不能一概解释成同一种错误。

```bash
if grep -q 'ERROR' app.log; then
    printf '发现错误\n' >&2
fi
```

这里直接使用命令作为条件即可，不必先执行命令再检查 `$?`。如果需要读取 `$?`，也应立即保存，因为下一条命令会覆盖它。

`&&` 和 `||` 是基于退出状态的短路执行，但不建议把它们完全当作三元表达式：

```bash
check_config && start_service
command || printf 'command failed\n' >&2
```

默认情况下，管道的退出状态来自最后一个命令，因此左侧失败可能被掩盖：

```bash
producer | consumer
printf '%s\n' "$?"    # 默认只反映 consumer 的状态
```

Bash 脚本常以这组设置开头：

```bash
#!/usr/bin/env bash
set -euo pipefail
```

- `-e`：尽量在未处理命令失败时退出。
- `-u`：读取未定义变量时报错。
- `pipefail`：管道中任一环节失败时，不再轻易被后续成功命令掩盖。

但 `set -e` 不是通用的“自动错误处理”。命令处于 `if`、`while`、`&&`、`||` 等条件上下文时，行为会有例外；函数和命令替换也容易让初学者判断失误。关键操作仍应显式检查，并输出有意义的错误信息。

临时资源可以通过 `trap` 清理：

```bash
#!/usr/bin/env bash
set -euo pipefail

workdir=$(mktemp -d)
trap 'rm -rf -- "$workdir"' EXIT

[[ $# -eq 1 ]] || {
    printf '用法：%s <输入文件>\n' "$0" >&2
    exit 2
}

[[ -r $1 ]] || {
    printf '无法读取：%s\n' "$1" >&2
    exit 1
}

gzip -c -- "$1" >"$workdir/data.gz"
printf '临时压缩文件：%s\n' "$workdir/data.gz"
```

按下 `Ctrl-C` 时，终端通常向前台进程组发送 `SIGINT`，并不只是“跳过当前一行”。普通终止进程可以先发送 `SIGTERM`，给程序清理资源的机会；`SIGKILL` 无法被捕获或处理，应作为最后手段。

调试脚本时，比起到处添加 `echo`，我更喜欢按需开启执行跟踪：

```bash
bash -x script.sh input.txt
```

静态检查工具 ShellCheck 也很有价值，它能发现未加引号、错误条件、不可移植写法等一大类问题。

## 1.7 权限不仅决定“能不能运行”

文件和目录上的 `rwx` 含义并不完全一样：

- 对普通文件，执行权限允许把它作为程序尝试执行。
- 对目录，`r` 主要允许读取目录项名称，`x` 允许进入和穿越目录；仅有 `r` 而没有 `x`，往往仍无法访问其中的文件。
- 创建、删除目录项通常与目录的写权限和执行权限有关，不完全取决于目标文件自身是否可写。

因此，“文件只读”不等于“任何人都无法删除它”。不能操作目录时，也不一定需要给文件本身随便加权限。

脚本有两种常见运行方式：

```bash
bash script.sh       # 明确交给 Bash，不要求脚本有可执行位
./script.sh          # 需要可执行位，并由 shebang 等机制决定解释器
```

使用第二种方式时，脚本第一行应明确解释器：

```bash
#!/usr/bin/env bash
```

然后只给所需用户添加执行权限：

```bash
chmod u+x script.sh
```

不建议用 `chmod 777` 解决所有权限问题，它既可能带来安全风险，也经常只是掩盖了所有者、用户组或目录权限配置错误。另外，脚本的换行符要适合当前系统；Windows 的 CRLF 可能让 shebang 被解析成带有隐藏 `\r` 的解释器路径。

## 1.8 一个更接近实际工作的流式处理例子

假设要统计日志中出现次数最多的前十个首字段，可以把职责拆给不同工具：

```bash
awk '
    { count[$1]++ }
    END {
        for (key in count)
            printf "%10d %s\n", count[key], key
    }
' app.log |
sort -nr |
head -n 10
```

这个管道体现了我认为 Shell 最重要的思路：**每个程序完成一种转换，中间尽量传递文本流，而不是手工复制临时结果。**

但它仍有明确假设：

- 首字段必须是可用于分组的关键字，不能包含空白。
- `sort -nr` 按数值逆序排列；为了排序，它可能需要暂存大量数据，不能像普通过滤器那样完全逐行输出。
- `head` 提前结束后，上游可能收到 `SIGPIPE`。
- 如果 `awk` 没有读到有效记录，结果为空不一定是错误，需要结合日志格式判断。

对于简单的重复行统计，`uniq` 只处理相邻重复项，所以常见组合是：

```bash
sort input.txt | uniq -c | sort -nr
```

排序和正则匹配还会受到 locale 影响。需要统一的字节序或排查性能问题时，可以对单次命令使用 `LC_ALL=C`，但不要不加判断地永久修改所有程序的语言环境。

### 安全地组合 find 与其他命令

不要依赖解析 `ls` 的输出来批量处理文件。文件名可能包含空格、换行符、通配符或前导短横线，更稳妥的方式是使用 NUL 分隔：

```bash
find . -type f -name '*.log' -print0 |
    xargs -0 grep -nH 'ERROR'
```

`-print0` 与 `-0` 配套，用 NUL 字符分隔文件名。GNU `xargs` 还能加 `-r`，避免输入为空时仍执行一次命令，但这不是所有系统都支持的选项，编写跨平台脚本时需要检查。

文本工具也有自己的“输入语言”：

- `grep` 默认把模式视为正则表达式；搜索字面字符串时用 `grep -F`。
- `grep -E` 使用扩展正则，不能把所有正则语法都默认当成通用写法。
- `sed` 的正则、就地编辑参数在 GNU 与 BSD 实现间存在差异，不要只在一个系统验证后就假定到处兼容。
- `awk` 默认可按空白拆分字段，但处理 CSV、带引号字段或复杂日志时，简单 `$1`、`$2` 往往不够，需要专门解析器。

## 1.9 写命令前值得保留的检查习惯

- 先用小样本、只读命令验证，再接入修改或删除操作。
- `rm`、批量重命名和覆盖重定向尤其危险；`>` 会截断已有文件，即使后面的程序很快失败。
- 删除前先输出匹配结果，确认搜索范围没有误包含 `.git`、挂载目录或软链接指向的重要位置。
- 变量作为单个参数传递时使用 `"$var"`，遍历数组时使用 `"${array[@]}"`。
- 不解析 `ls`，不随意使用 `eval`，也不把未经确认的外部输入直接拼进 Shell 命令。
- 密码、令牌等敏感信息不要直接写进命令行或提交到脚本仓库；命令可能进入历史记录，进程参数和环境信息也可能被同机其他主体看到。
- 需要改变当前 Shell 的目录、变量或选项时，用 `source script.sh`；普通执行脚本通常发生在子进程环境中，其修改不会返回父 Shell。
- 尽量让脚本显式声明依赖、输入和失败行为，而不是依赖自己机器上的别名、当前目录及偶发环境。

## 1.10 小结

我理解的 Shell 核心并不是记住尽可能多的命令，而是掌握一套组合模型：**进程负责执行，环境负责传递配置，文件描述符负责连接数据，退出状态负责表达控制流。** 在这个模型上，管道、重定向、变量展开和权限问题就能统一理解。

真正可靠的 Shell 用法通常包含两部分：交互时利用补全、历史和短管道快速探索；固化成脚本时则补齐引号、输入检查、错误处理、清理逻辑和可移植性验证。探索可以灵活，自动化必须明确。

课程参考：

- [Missing Semester：Shell 课程](https://missing-semester-cn.github.io/2020/course-shell/)
- [Missing Semester：Shell 工具与脚本](https://missing-semester-cn.github.io/2020/shell-tools/)
