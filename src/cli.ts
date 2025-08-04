#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import { Interpreter } from './index';

/**
 * 命令行参数解析
 */
interface CLIOptions {
    file?: string;
    execute?: string;
    help?: boolean;
    version?: boolean;
}

/**
 * 解析命令行参数
 */
function parseArgs(args: string[]): CLIOptions {
    const options: CLIOptions = {};

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        switch (arg) {
            case '-h':
            case '--help':
                options.help = true;
                break;
            case '-v':
            case '--version':
                options.version = true;
                break;
            case '-e':
            case '--execute':
                if (i + 1 < args.length) {
                    options.execute = args[++i];
                } else {
                    console.error('错误: -e/--execute 需要一个参数');
                    process.exit(1);
                }
                break;
            default:
                if (!arg.startsWith('-') && !options.file) {
                    options.file = arg;
                }
                break;
        }
    }

    return options;
}

/**
 * 显示帮助信息
 */
function showHelp(): void {
    console.log(`
简单的JavaScript语言解释器

用法:
  js-interpreter [选项] [文件]
  js-interpreter -e "代码"

选项:
  -h, --help          显示帮助信息
  -v, --version       显示版本信息
  -e, --execute <代码> 直接执行JavaScript代码

示例:
  js-interpreter script.js        # 执行文件
  js-interpreter -e "var x = 5; console.log(x);"  # 执行代码
  
支持的JavaScript特性:
  - 变量声明 (var, let, const)
  - 算术运算 (+, -, *, /, %)
  - 比较运算 (==, !=, <, >, <=, >=)
  - 条件语句 (if/else)
  - 函数定义和调用
  - 作用域管理
`);
}

/**
 * 显示版本信息
 */
function showVersion(): void {
    const packagePath = path.join(__dirname, '..', 'package.json');
    try {
        const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
        console.log(`js-interpreter v${packageJson.version}`);
    } catch {
        console.log('js-interpreter v1.0.0');
    }
}

/**
 * 读取文件内容
 */
function readFile(filePath: string): string {
    try {
        const fullPath = path.resolve(filePath);
        return fs.readFileSync(fullPath, 'utf-8');
    } catch (error) {
        console.error(`错误: 无法读取文件 '${filePath}'`);
        if (error instanceof Error) {
            console.error(`详细信息: ${error.message}`);
        }
        process.exit(1);
    }
}

/**
 * 执行JavaScript代码
 */
function executeCode(source: string): void {
    const interpreter = new Interpreter();

    try {
        const result = interpreter.execute(source);

        // 如果有结果且不是undefined，则输出结果
        if (result !== undefined) {
            console.log(formatValue(result));
        }
    } catch (error) {
        console.error('执行错误:');

        if (interpreter.hasErrors()) {
            console.error(interpreter.formatErrors());
        } else {
            console.error(error instanceof Error ? error.message : String(error));
        }

        process.exit(1);
    }
}

/**
 * 格式化输出值
 */
function formatValue(value: unknown): string {
    if (value === null) {
        return 'null';
    }
    if (value === undefined) {
        return 'undefined';
    }
    if (typeof value === 'string') {
        return value;
    }
    if (typeof value === 'object') {
        try {
            return JSON.stringify(value);
        } catch {
            return '[Object]';
        }
    }
    return String(value);
}

/**
 * 主函数
 */
function main(): void {
    const args = process.argv.slice(2);
    const options = parseArgs(args);

    // 显示帮助信息
    if (options.help) {
        showHelp();
        return;
    }

    // 显示版本信息
    if (options.version) {
        showVersion();
        return;
    }

    // 直接执行代码
    if (options.execute) {
        executeCode(options.execute);
        return;
    }

    // 执行文件
    if (options.file) {
        const source = readFile(options.file);
        executeCode(source);
        return;
    }

    // 没有指定文件或代码，显示帮助
    console.error('错误: 请指定要执行的文件或使用 -e 选项执行代码');
    console.error('使用 --help 查看帮助信息');
    process.exit(1);
}

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error.message);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    console.error('未处理的Promise拒绝:', reason);
    process.exit(1);
});

// 运行主函数
if (require.main === module) {
    main();
}
