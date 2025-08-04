# 简单的JavaScript语言解释器

一个用于学习编程语言原理的简单JavaScript解释器，支持JavaScript语言的核心子集。

## 功能特性

- 🔤 **词法分析** - 将源代码分解为词法单元
- 🌳 **语法分析** - 构建抽象语法树（AST）
- ⚡ **代码执行** - 解释执行JavaScript代码
- 🔍 **作用域管理** - 支持词法作用域和变量提升
- ❌ **错误处理** - 详细的错误报告和位置信息

## 支持的JavaScript特性

### 数据类型

- 数字 (Number)
- 字符串 (String)  
- 布尔值 (Boolean)
- 空值 (null)
- 未定义 (undefined)

### 变量声明

- `var` 声明
- `let` 声明  
- `const` 声明

### 运算符

- 算术运算：`+`, `-`, `*`, `/`, `%`
- 赋值运算：`=`
- 比较运算：`==`, `!=`, `<`, `>`, `<=`, `>=`

### 控制流

- `if`/`else` 条件语句
- 函数定义和调用
- `return` 语句

## 安装

```bash
# 克隆项目
git clone <repository-url>
cd simple-javascript-interpreter

# 安装依赖
npm install

# 构建项目
npm run build
```

## 使用方法

### 命令行使用

```bash
# 执行JavaScript文件
node dist/cli.js example.js

# 直接执行代码
node dist/cli.js -e "var x = 5; console.log(x * 2);"
```

### 编程接口

```typescript
import { Interpreter } from './src/index';

const interpreter = new Interpreter();
const result = interpreter.execute(`
  var x = 10;
  var y = 20;
  x + y;
`);
console.log(result); // 30
```

## 开发

### 脚本命令

```bash
# 开发模式（监听文件变化）
npm run dev

# 构建项目
npm run build

# 运行测试
npm test

# 监听测试
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage

# 代码检查
npm run lint

# 修复代码风格问题
npm run lint:fix
```

### 项目结构

```
src/
├── lexer/          # 词法分析器
├── parser/         # 语法分析器
├── evaluator/      # 求值器
├── environment/    # 环境管理
├── errors/         # 错误处理
├── types.ts        # 类型定义
├── index.ts        # 主入口
└── cli.ts          # 命令行接口

tests/              # 测试文件
docs/               # 项目文档
```

## 示例代码

### 变量声明和算术运算

```javascript
var a = 10;
let b = 20;
const c = a + b;
console.log(c); // 30
```

### 函数定义和调用

```javascript
function add(x, y) {
  return x + y;
}

var result = add(5, 3);
console.log(result); // 8
```

### 条件语句

```javascript
var x = 15;

if (x > 10) {
  console.log("x is greater than 10");
} else {
  console.log("x is not greater than 10");
}
```

## 架构设计

本解释器采用经典的三阶段处理流程：

1. **词法分析 (Lexical Analysis)** - 将源代码字符串转换为词法单元流
2. **语法分析 (Syntactic Analysis)** - 将词法单元流转换为抽象语法树
3. **代码执行 (Evaluation)** - 遍历AST并执行代码逻辑

## 贡献

欢迎提交Issue和Pull Request来改进这个项目！

## 许可证

MIT License
