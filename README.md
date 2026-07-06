# HEXAI Canvas - 前端实战题

> **岗位**：前端开发工程师（画布方向）
> **公司**：致拓智能科技（杭州）
> **技术栈**：React 18 + Next.js 15 + TypeScript + Tailwind CSS + Fabric.js

## 项目结构

```
├── src/
│   ├── app/
│   │   ├── globals.css      # 全局样式
│   │   ├── layout.tsx       # 布局组件
│   │   └── page.tsx         # 主页面（三栏布局）
│   └── components/
│       └── CanvasComponent.tsx  # Fabric.js 画布组件
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 安装与运行

```bash
# 安装依赖
npm install --registry=https://registry.npmmirror.com

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 题 1：三栏布局

### 实现功能

1. **Header**：固定高度 60px，包含标题和收起按钮
2. **左侧工具栏**：固定宽度 240px，可通过 Header 按钮收起
3. **中间画布区域**：自适应填充剩余空间
4. **右侧面板**：固定宽度 320px，可通过 Header 按钮收起
5. **工具栏按钮**：矩形、圆形、文字（3 个按钮）
6. **右侧面板**：空 div，id="panel"

### 技术实现

- 使用 Tailwind CSS 实现响应式布局
- 使用 flex 布局实现三栏结构
- 使用 useState 管理左右栏的收起状态
- 使用 transition-all 实现平滑收起动画

## 题 2：画布对象操作

### Fabric.js 版本

使用 Fabric.js v6.5.0

### 实现功能

1. **初始化画布**：创建 Fabric.js Canvas，铺满中间区域
2. **加载图片**：使用 `fabric.Image.fromURL` 加载 3 张占位图，横向排列
3. **点击选中**：点击图片可选中（显示选中边框）- Fabric.js 默认支持
4. **拖拽移动**：选中后可拖拽移动 - Fabric.js 默认支持
5. **滚轮缩放画布**：以鼠标当前位置为缩放中心缩放整个画布视图
6. **双击删除**：双击对象将其从画布删除
7. **等比缩放**：设置 `lockUniScaling: true` 确保对象拖拽缩放时保持宽高比

### 关键代码

```typescript
// 滚轮缩放（以鼠标为中心）
canvas.on('mouse:wheel', (opt) => {
  const delta = opt.e.deltaY
  let zoom = canvas.getZoom()
  zoom *= 0.999 ** delta
  const point = canvas.getPointer(opt.e)
  canvas.zoomToPoint(point, zoom)
})

// 双击删除
canvas.on('mouse:dblclick', (opt) => {
  const target = opt.target
  if (target) {
    canvas.remove(target)
  }
})

// 等比缩放
img.set({ lockUniScaling: true })
```

## 题 3：撤销 / 重做设计

### 1. 数据结构设计

使用双栈结构来实现撤销/重做：

```typescript
interface HistoryAction {
  type: 'add' | 'remove' | 'move' | 'scale' | 'rotate' | 'modify';
  target: string;  // 对象唯一标识
  before?: object; // 操作前的状态
  after?: object;  // 操作后的状态
  timestamp: number;
}

class HistoryManager {
  undoStack: HistoryAction[] = [];
  redoStack: HistoryAction[] = [];
  maxHistory: number = 50;
}
```

### 2. 操作判断与记录

**"有意义的操作"定义**：

- **添加对象**：记录 `add` 操作，保存对象完整数据
- **删除对象**：记录 `remove` 操作，保存被删除对象的数据
- **移动对象**：只在拖拽结束时记录一次 `move` 操作（`object:modified` 事件）
- **缩放/旋转**：只在变换结束时记录一次（`object:modified` 事件）
- **属性修改**：属性变化时记录

**不记录的情况**：

- 拖拽过程中的每帧位置变化（性能问题）
- 对象选中/取消选中状态变化

**监听时机**：

```typescript
canvas.on('object:added', (e) => {
  recordAction({
    type: 'add',
    target: e.target.id,
    after: serializeObject(e.target)
  });
});

canvas.on('object:removed', (e) => {
  recordAction({
    type: 'remove',
    target: e.target.id,
    before: serializeObject(e.target)
  });
});

canvas.on('object:modified', (e) => {
  recordAction({
    type: 'modify',
    target: e.target.id,
    before: e.target._previousState,
    after: serializeObject(e.target)
  });
});
```

### 3. 撤销与重做实现

**撤销流程**：

```typescript
function undo() {
  if (undoStack.length === 0) return;
  
  const action = undoStack.pop()!;
  redoStack.push(action);
  
  switch (action.type) {
    case 'add':
      canvas.remove(getObjectById(action.target));
      break;
    case 'remove':
      canvas.add(deserializeObject(action.before!));
      break;
    case 'modify':
      const obj = getObjectById(action.target);
      restoreObjectState(obj, action.before!);
      break;
  }
  
  canvas.renderAll();
}
```

**重做流程**：

```typescript
function redo() {
  if (redoStack.length === 0) return;
  
  const action = redoStack.pop()!;
  undoStack.push(action);
  
  switch (action.type) {
    case 'add':
      canvas.add(deserializeObject(action.after!));
      break;
    case 'remove':
      canvas.remove(getObjectById(action.target));
      break;
    case 'modify':
      const obj = getObjectById(action.target);
      restoreObjectState(obj, action.after!);
      break;
  }
  
  canvas.renderAll();
}
```

### 4. 历史记录上限处理

当历史记录超过 50 步时，移除最早的记录：

```typescript
function recordAction(action: HistoryAction) {
  undoStack.push(action);
  
  if (undoStack.length > maxHistory) {
    undoStack.shift();
  }
  
  redoStack = [];
}
```

### 5. 新操作后的重做队列处理

当撤销后执行新操作时，清空重做队列：

```typescript
function recordAction(action: HistoryAction) {
  undoStack.push(action);
  redoStack = []; // 新操作后，重做队列失效
}
```

### 快捷键绑定

```typescript
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'z') {
      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }
      e.preventDefault();
    }
  }
});
```

## 遇到的问题与解决方式

1. **create-next-app 权限问题**：手动创建项目结构，避免使用官方脚手架
2. **npm 镜像超时**：使用 npmmirror 镜像源安装依赖
3. **Fabric.js v6 API 兼容**：使用 `canvas.getPointer()` 获取鼠标位置（v6 兼容）
4. **画布尺寸自适应**：监听 window.resize 事件动态调整画布尺寸

## 待完善部分

1. 左侧工具栏按钮的实际功能（添加矩形、圆形、文字到画布）
2. 右侧面板的属性编辑功能
3. 撤销/重做功能的完整实现
4. 对象拖拽时的状态保存（_previousState）
5. 对象序列化/反序列化工具函数
