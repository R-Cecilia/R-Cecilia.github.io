---
title: 全排列问题
description: 通过交换和撤销选择枚举全排列。
keywords: []
weight: 1
status: learned
draft: false
date: '2026-12-15T21:46:28+08:00'
lastmod: '2026-12-15T21:46:28+08:00'
---
# 全排列问题

每次选定当前位置的元素，递归排列剩余元素。下面的实现假设输入非空且元素互不相同。

```C++
//排列问题：求一个序列的全排列
void Permute(vector<int>& a,int k){
    // 只剩下一个元素，输出当前排列
    if(k==a.size()-1){
        for(int x:a)
            cout<<x<<" ";
        cout<<endl;
        return;
    }

    for(int i=k;i<a.size();i++){
        swap(a[k],a[i]);       // 交换
        Permute(a,k+1);        // 递归
        swap(a[k],a[i]);       // 恢复
    }
}
```

这种尝试一种选择 → 递归处理 → 撤销选择 → 尝试下一种选择的过程，就叫作回溯（Backtracking）。
回溯的核心流程

1. 选择一个元素，修改当前状态。
2. 递归进入下一层，继续搜索。
3. 递归返回，撤销刚才的修改。
4. 尝试其他可能的选择。
