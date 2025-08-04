import { ReferenceError } from '../errors';
import { RuntimeValue } from '../types';

/**
 * 变量声明类型
 */
export type DeclarationType = 'var' | 'let' | 'const';

/**
 * 变量信息
 */
interface VariableInfo {
    value: RuntimeValue;
    type: DeclarationType;
    initialized: boolean;
}

/**
 * 环境类 - 管理变量作用域和值
 */
export class Environment {
    private variables: Map<string, VariableInfo> = new Map();
    private parent: Environment | null = null;

    constructor(parent?: Environment) {
        this.parent = parent || null;
    }

    /**
     * 声明变量
     */
    public declare(name: string, type: DeclarationType, value?: RuntimeValue): void {
        // 检查是否在当前作用域中已经声明
        if (this.variables.has(name)) {
            throw new ReferenceError(`变量 '${name}' 已经声明过了`);
        }

        // let和const不允许在同一作用域重复声明
        if ((type === 'let' || type === 'const') && this.variables.has(name)) {
            throw new ReferenceError(`标识符 '${name}' 已经被声明`);
        }

        this.variables.set(name, {
            value: value ?? undefined,
            type,
            initialized: value !== undefined
        });
    }

    /**
     * 赋值变量
     */
    public assign(name: string, value: RuntimeValue): void {
        const variable = this.findVariable(name);

        if (!variable) {
            throw new ReferenceError(`未定义的变量 '${name}'`);
        }

        // const变量不能重新赋值
        if (variable.type === 'const' && variable.initialized) {
            throw new TypeError(`不能给const变量 '${name}' 重新赋值`);
        }

        // let变量必须先初始化
        if (variable.type === 'let' && !variable.initialized) {
            throw new ReferenceError(`在初始化前不能访问 '${name}'`);
        }

        variable.value = value;
        variable.initialized = true;
    }

    /**
     * 获取变量值
     */
    public getValue(name: string): RuntimeValue {
        const variable = this.findVariable(name);

        if (!variable) {
            throw new ReferenceError(`未定义的变量 '${name}'`);
        }

        // let和const变量在初始化前不能访问
        if ((variable.type === 'let' || variable.type === 'const') && !variable.initialized) {
            throw new ReferenceError(`在初始化前不能访问 '${name}'`);
        }

        return variable.value;
    }

    /**
     * 检查变量是否存在
     */
    public hasVariable(name: string): boolean {
        return this.findVariable(name) !== null;
    }

    /**
     * 查找变量（沿着作用域链向上搜索）
     */
    private findVariable(name: string): VariableInfo | null {
        // 先在当前环境中查找
        if (this.variables.has(name)) {
            return this.variables.get(name)!;
        }

        // 如果当前环境中没有，向上查找父环境
        if (this.parent) {
            const parentVariable = this.parent.findVariable(name);
            return parentVariable;
        }

        return null;
    }

    /**
     * 查找变量所在的环境
     */
    private findEnvironment(name: string): Environment | null {
        // 先在当前环境中查找
        if (this.variables.has(name)) {
            return this;
        }

        // 如果当前环境中没有，向上查找父环境
        if (this.parent) {
            return this.parent.findEnvironment(name);
        }

        return null;
    }

    /**
     * 获取当前环境中的所有变量名
     */
    public getVariableNames(): string[] {
        return Array.from(this.variables.keys());
    }

    /**
     * 创建子环境
     */
    public createChild(): Environment {
        return new Environment(this);
    }

    /**
     * 获取父环境
     */
    public getParent(): Environment | null {
        return this.parent;
    }

    /**
     * 调试用：打印环境信息
     */
    public debug(): string {
        const currentVars = Array.from(this.variables.entries())
            .map(([name, info]) => `${name}: ${info.value} (${info.type})`)
            .join(', ');

        let result = `当前环境: { ${currentVars} }`;

        if (this.parent) {
            result += `\n父环境: ${this.parent.debug()}`;
        }

        return result;
    }
}
