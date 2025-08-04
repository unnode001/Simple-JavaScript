import { Position } from '../types';

/**
 * 解释器错误基类
 */
export abstract class InterpreterError extends Error {
    public readonly position: Position | undefined;
    public readonly errorType: string;

    constructor(message: string, position?: Position) {
        super(message);
        this.name = this.constructor.name;
        this.position = position;
        this.errorType = this.constructor.name;

        // 确保错误的原型链正确
        Object.setPrototypeOf(this, new.target.prototype);
    }

    /**
     * 格式化错误消息，包含位置信息
     */
    public formatMessage(): string {
        if (!this.position) {
            return `${this.errorType}: ${this.message}`;
        }

        return `${this.errorType}: ${this.message} (行 ${this.position.line}, 列 ${this.position.column})`;
    }
}

/**
 * 词法错误 - 在词法分析阶段遇到非法字符或格式错误
 */
export class LexicalError extends InterpreterError {
    constructor(message: string, position?: Position) {
        super(message, position);
    }
}

/**
 * 语法错误 - 在语法分析阶段遇到不符合语法规则的结构
 */
export class SyntaxError extends InterpreterError {
    constructor(message: string, position?: Position) {
        super(message, position);
    }
}

/**
 * 引用错误 - 访问未定义的变量或函数
 */
export class ReferenceError extends InterpreterError {
    constructor(message: string, position?: Position) {
        super(message, position);
    }
}

/**
 * 类型错误 - 类型不匹配或非法操作
 */
export class TypeError extends InterpreterError {
    constructor(message: string, position?: Position) {
        super(message, position);
    }
}

/**
 * 运行时错误 - 程序执行时遇到的错误
 */
export class RuntimeError extends InterpreterError {
    constructor(message: string, position?: Position) {
        super(message, position);
    }
}

/**
 * 错误报告器 - 统一管理错误的收集和报告
 */
export class ErrorReporter {
    private errors: InterpreterError[] = [];

    /**
     * 添加错误
     */
    public addError(error: InterpreterError): void {
        this.errors.push(error);
    }

    /**
     * 检查是否有错误
     */
    public hasErrors(): boolean {
        return this.errors.length > 0;
    }

    /**
     * 获取所有错误
     */
    public getErrors(): InterpreterError[] {
        return [...this.errors];
    }

    /**
     * 清空错误列表
     */
    public clearErrors(): void {
        this.errors = [];
    }

    /**
     * 格式化所有错误消息
     */
    public formatErrors(): string {
        if (this.errors.length === 0) {
            return '没有错误';
        }

        return this.errors
            .map(error => error.formatMessage())
            .join('\n');
    }

    /**
     * 抛出第一个错误（如果存在）
     */
    public throwFirstError(): void {
        if (this.errors.length > 0) {
            throw this.errors[0];
        }
    }
}
