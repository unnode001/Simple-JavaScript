import { Environment } from '../environment';
import { ReferenceError, RuntimeError, TypeError } from '../errors';
import {
    AssignmentExpression,
    BinaryExpression,
    BlockStatement,
    BooleanLiteral,
    CallExpression,
    Expression,
    ExpressionStatement,
    FunctionDeclaration,
    FunctionValue,
    Identifier,
    IfStatement,
    MemberExpression,
    NullLiteral,
    NumericLiteral,
    Position,
    Program,
    ReturnStatement,
    RuntimeValue,
    Statement,
    StringLiteral,
    UndefinedLiteral,
    VariableDeclaration
} from '../types';

/**
 * 函数返回异常（用于实现return语句）
 */
class ReturnException extends Error {
    public readonly value: RuntimeValue;

    constructor(value: RuntimeValue) {
        super('Return');
        this.value = value;
    }
}

/**
 * 求值器类
 */
export class Evaluator {
    private globalEnvironment: Environment;

    constructor() {
        this.globalEnvironment = new Environment();
        this.setupBuiltins();
    }

    /**
     * 求值程序
     */
    public evaluate(node: Program): RuntimeValue {
        return this.evaluateProgram(node, this.globalEnvironment);
    }

    /**
     * 求值程序节点
     */
    private evaluateProgram(node: Program, env: Environment): RuntimeValue {
        let result: RuntimeValue = undefined;

        for (const statement of node.body) {
            result = this.evaluateStatement(statement, env);
        }

        return result;
    }

    /**
     * 求值语句
     */
    private evaluateStatement(node: Statement, env: Environment): RuntimeValue {
        switch (node.type) {
            case 'VariableDeclaration':
                return this.evaluateVariableDeclaration(node as VariableDeclaration, env);
            case 'FunctionDeclaration':
                return this.evaluateFunctionDeclaration(node as FunctionDeclaration, env);
            case 'ReturnStatement':
                return this.evaluateReturnStatement(node as ReturnStatement, env);
            case 'IfStatement':
                return this.evaluateIfStatement(node as IfStatement, env);
            case 'BlockStatement':
                return this.evaluateBlockStatement(node as BlockStatement, env);
            case 'ExpressionStatement':
                return this.evaluateExpressionStatement(node as ExpressionStatement, env);
            default:
                throw new RuntimeError(`未支持的语句类型: ${node.type}`, node.loc?.start);
        }
    }

    /**
     * 求值表达式
     */
    private evaluateExpression(node: Expression, env: Environment): RuntimeValue {
        switch (node.type) {
            case 'NumericLiteral':
                return this.evaluateNumericLiteral(node as NumericLiteral);
            case 'StringLiteral':
                return this.evaluateStringLiteral(node as StringLiteral);
            case 'BooleanLiteral':
                return this.evaluateBooleanLiteral(node as BooleanLiteral);
            case 'NullLiteral':
                return this.evaluateNullLiteral(node as NullLiteral);
            case 'UndefinedLiteral':
                return this.evaluateUndefinedLiteral(node as UndefinedLiteral);
            case 'Identifier':
                return this.evaluateIdentifier(node as Identifier, env);
            case 'BinaryExpression':
                return this.evaluateBinaryExpression(node as BinaryExpression, env);
            case 'AssignmentExpression':
                return this.evaluateAssignmentExpression(node as AssignmentExpression, env);
            case 'CallExpression':
                return this.evaluateCallExpression(node as CallExpression, env);
            case 'MemberExpression':
                return this.evaluateMemberExpression(node as MemberExpression, env);
            default:
                throw new RuntimeError(`未支持的表达式类型: ${node.type}`, node.loc?.start);
        }
    }

    /**
     * 求值变量声明
     */
    private evaluateVariableDeclaration(node: VariableDeclaration, env: Environment): RuntimeValue {
        for (const declarator of node.declarations) {
            const name = declarator.id.name;
            let value: RuntimeValue = undefined;

            if (declarator.init) {
                value = this.evaluateExpression(declarator.init, env);
            }

            env.declare(name, node.kind, value);
        }

        return undefined;
    }

    /**
     * 求值函数声明
     */
    private evaluateFunctionDeclaration(node: FunctionDeclaration, env: Environment): RuntimeValue {
        if (!node.id) {
            throw new RuntimeError('函数声明必须有名称', node.loc?.start);
        }

        const name = node.id.name;
        const params = node.params.map(param => param.name);
        const body = node.body.body;

        // 创建函数值对象
        const functionValue: FunctionValue = {
            type: 'function',
            params,
            body,
            closure: new Map(env.getVariableNames().map(varName => [varName, env.getValue(varName)]))
        };

        env.declare(name, 'var', functionValue);
        return functionValue;
    }

    /**
     * 求值返回语句
     */
    private evaluateReturnStatement(node: ReturnStatement, env: Environment): RuntimeValue {
        let value: RuntimeValue = undefined;

        if (node.argument) {
            value = this.evaluateExpression(node.argument, env);
        }

        throw new ReturnException(value);
    }

    /**
     * 求值条件语句
     */
    private evaluateIfStatement(node: IfStatement, env: Environment): RuntimeValue {
        const testValue = this.evaluateExpression(node.test, env);
        const isTruthy = this.isTruthy(testValue);

        if (isTruthy) {
            return this.evaluateStatement(node.consequent, env);
        } else if (node.alternate) {
            return this.evaluateStatement(node.alternate, env);
        }

        return undefined;
    }

    /**
     * 求值块语句
     */
    private evaluateBlockStatement(node: BlockStatement, env: Environment): RuntimeValue {
        // 创建新的作用域
        const blockEnv = env.createChild();
        let result: RuntimeValue = undefined;

        for (const statement of node.body) {
            result = this.evaluateStatement(statement, blockEnv);
        }

        return result;
    }

    /**
     * 求值表达式语句
     */
    private evaluateExpressionStatement(node: ExpressionStatement, env: Environment): RuntimeValue {
        return this.evaluateExpression(node.expression, env);
    }

    /**
     * 求值数字字面量
     */
    private evaluateNumericLiteral(node: NumericLiteral): RuntimeValue {
        return node.value;
    }

    /**
     * 求值字符串字面量
     */
    private evaluateStringLiteral(node: StringLiteral): RuntimeValue {
        return node.value;
    }

    /**
     * 求值布尔字面量
     */
    private evaluateBooleanLiteral(node: BooleanLiteral): RuntimeValue {
        return node.value;
    }

    /**
     * 求值null字面量
     */
    private evaluateNullLiteral(node: NullLiteral): RuntimeValue {
        return node.value;
    }

    /**
     * 求值undefined字面量
     */
    private evaluateUndefinedLiteral(node: UndefinedLiteral): RuntimeValue {
        return node.value;
    }

    /**
     * 求值标识符
     */
    private evaluateIdentifier(node: Identifier, env: Environment): RuntimeValue {
        try {
            return env.getValue(node.name);
        } catch (error) {
            throw new ReferenceError(`未定义的变量 '${node.name}'`, node.loc?.start);
        }
    }

    /**
     * 求值二元表达式
     */
    private evaluateBinaryExpression(node: BinaryExpression, env: Environment): RuntimeValue {
        const left = this.evaluateExpression(node.left, env);
        const right = this.evaluateExpression(node.right, env);

        switch (node.operator) {
            case '+':
                return this.performAddition(left, right, node.loc?.start);
            case '-':
                return this.performSubtraction(left, right, node.loc?.start);
            case '*':
                return this.performMultiplication(left, right, node.loc?.start);
            case '/':
                return this.performDivision(left, right, node.loc?.start);
            case '%':
                return this.performModulo(left, right, node.loc?.start);
            case '==':
                return this.performEquality(left, right);
            case '!=':
                return !this.performEquality(left, right);
            case '<':
                return this.performLessComparison(left, right, node.loc?.start);
            case '>':
                return this.performGreaterComparison(left, right, node.loc?.start);
            case '<=':
                return this.performLessEqualComparison(left, right, node.loc?.start);
            case '>=':
                return this.performGreaterEqualComparison(left, right, node.loc?.start);
            default:
                throw new RuntimeError(`未支持的二元操作符: ${node.operator}`, node.loc?.start);
        }
    }

    /**
     * 求值赋值表达式
     */
    private evaluateAssignmentExpression(node: AssignmentExpression, env: Environment): RuntimeValue {
        if (node.left.type !== 'Identifier') {
            throw new RuntimeError('赋值表达式的左侧必须是标识符', node.loc?.start);
        }

        const identifier = node.left as Identifier;
        const value = this.evaluateExpression(node.right, env);

        env.assign(identifier.name, value);
        return value;
    }

    /**
     * 求值函数调用表达式
     */
    private evaluateCallExpression(node: CallExpression, env: Environment): RuntimeValue {
        const callee = this.evaluateExpression(node.callee, env);

        if (typeof callee === 'function') {
            // 内置函数
            const args = node.arguments.map(arg => this.evaluateExpression(arg, env));
            return callee(...args);
        }

        if (typeof callee === 'object' && callee !== null && (callee as FunctionValue).type === 'function') {
            // 用户定义的函数
            const func = callee as FunctionValue;
            const args = node.arguments.map(arg => this.evaluateExpression(arg, env));

            return this.callUserFunction(func, args, env);
        }

        throw new TypeError(`'${typeof callee}' 不是一个函数`, node.loc?.start);
    }

    /**
     * 求值成员表达式
     */
    private evaluateMemberExpression(node: MemberExpression, env: Environment): RuntimeValue {
        const object = this.evaluateExpression(node.object, env);

        if (object === null || object === undefined) {
            throw new TypeError(`无法读取 ${object} 的属性`, node.loc?.start);
        }

        let propertyName: string;
        if (node.computed) {
            // 计算属性 obj[prop]
            const property = this.evaluateExpression(node.property, env);
            propertyName = String(property);
        } else {
            // 点号属性 obj.prop
            if (node.property.type !== 'Identifier') {
                throw new TypeError('属性名必须是标识符', node.property.loc?.start);
            }
            propertyName = (node.property as Identifier).name;
        }

        if (typeof object === 'object' && object !== null) {
            const obj = object as { [key: string]: RuntimeValue };
            return obj[propertyName];
        }

        throw new TypeError(`无法读取 '${typeof object}' 的属性 '${propertyName}'`, node.loc?.start);
    }

    /**
     * 调用用户定义的函数
     */
    private callUserFunction(func: FunctionValue, args: RuntimeValue[], env: Environment): RuntimeValue {
        // 创建函数执行环境
        const funcEnv = env.createChild();

        // 绑定参数
        for (let i = 0; i < func.params.length; i++) {
            const paramName = func.params[i];
            const argValue = i < args.length ? args[i] : undefined;
            funcEnv.declare(paramName, 'var', argValue);
        }

        // 绑定闭包变量
        for (const [name, value] of func.closure) {
            if (!funcEnv.hasVariable(name)) {
                funcEnv.declare(name, 'var', value);
            }
        }

        try {
            let result: RuntimeValue = undefined;

            for (const statement of func.body) {
                result = this.evaluateStatement(statement, funcEnv);
            }

            return result;
        } catch (error) {
            if (error instanceof ReturnException) {
                return error.value;
            }
            throw error;
        }
    }

    /**
     * 执行加法运算
     */
    private performAddition(left: RuntimeValue, right: RuntimeValue, position?: Position): RuntimeValue {
        // 字符串连接
        if (typeof left === 'string' || typeof right === 'string') {
            return String(left) + String(right);
        }

        // 数字加法
        if (typeof left === 'number' && typeof right === 'number') {
            return left + right;
        }

        throw new TypeError(`无法对 '${typeof left}' 和 '${typeof right}' 执行加法运算`, position);
    }

    /**
     * 执行减法运算
     */
    private performSubtraction(left: RuntimeValue, right: RuntimeValue, position?: Position): RuntimeValue {
        if (typeof left === 'number' && typeof right === 'number') {
            return left - right;
        }

        throw new TypeError(`无法对 '${typeof left}' 和 '${typeof right}' 执行减法运算`, position);
    }

    /**
     * 执行乘法运算
     */
    private performMultiplication(left: RuntimeValue, right: RuntimeValue, position?: Position): RuntimeValue {
        if (typeof left === 'number' && typeof right === 'number') {
            return left * right;
        }

        throw new TypeError(`无法对 '${typeof left}' 和 '${typeof right}' 执行乘法运算`, position);
    }

    /**
     * 执行除法运算
     */
    private performDivision(left: RuntimeValue, right: RuntimeValue, position?: Position): RuntimeValue {
        if (typeof left === 'number' && typeof right === 'number') {
            if (right === 0) {
                throw new RuntimeError('除数不能为零', position);
            }
            return left / right;
        }

        throw new TypeError(`无法对 '${typeof left}' 和 '${typeof right}' 执行除法运算`, position);
    }

    /**
     * 执行取模运算
     */
    private performModulo(left: RuntimeValue, right: RuntimeValue, position?: Position): RuntimeValue {
        if (typeof left === 'number' && typeof right === 'number') {
            if (right === 0) {
                throw new RuntimeError('除数不能为零', position);
            }
            return left % right;
        }

        throw new TypeError(`无法对 '${typeof left}' 和 '${typeof right}' 执行取模运算`, position);
    }

    /**
     * 执行相等性比较
     */
    private performEquality(left: RuntimeValue, right: RuntimeValue): boolean {
        // 简单的相等性比较（不考虑类型转换）
        return left === right;
    }

    /**
     * 执行小于比较
     */
    private performLessComparison(left: RuntimeValue, right: RuntimeValue, position?: Position): boolean {
        if (typeof left === 'number' && typeof right === 'number') {
            return left < right;
        }

        if (typeof left === 'string' && typeof right === 'string') {
            return left < right;
        }

        throw new TypeError(`无法比较 '${typeof left}' 和 '${typeof right}'`, position);
    }

    /**
     * 执行大于比较
     */
    private performGreaterComparison(left: RuntimeValue, right: RuntimeValue, position?: Position): boolean {
        if (typeof left === 'number' && typeof right === 'number') {
            return left > right;
        }

        if (typeof left === 'string' && typeof right === 'string') {
            return left > right;
        }

        throw new TypeError(`无法比较 '${typeof left}' 和 '${typeof right}'`, position);
    }

    /**
     * 执行小于等于比较
     */
    private performLessEqualComparison(left: RuntimeValue, right: RuntimeValue, position?: Position): boolean {
        if (typeof left === 'number' && typeof right === 'number') {
            return left <= right;
        }

        if (typeof left === 'string' && typeof right === 'string') {
            return left <= right;
        }

        throw new TypeError(`无法比较 '${typeof left}' 和 '${typeof right}'`, position);
    }

    /**
     * 执行大于等于比较
     */
    private performGreaterEqualComparison(left: RuntimeValue, right: RuntimeValue, position?: Position): boolean {
        if (typeof left === 'number' && typeof right === 'number') {
            return left >= right;
        }

        if (typeof left === 'string' && typeof right === 'string') {
            return left >= right;
        }

        throw new TypeError(`无法比较 '${typeof left}' 和 '${typeof right}'`, position);
    }

    /**
     * 判断值的真假性
     */
    private isTruthy(value: RuntimeValue): boolean {
        if (value === null || value === undefined) {
            return false;
        }
        if (typeof value === 'boolean') {
            return value;
        }
        if (typeof value === 'number') {
            return value !== 0 && !Number.isNaN(value);
        }
        if (typeof value === 'string') {
            return value.length > 0;
        }
        return true;
    }

    /**
     * 设置内置函数
     */
    private setupBuiltins(): void {
        // console.log 实现
        const consoleObj = {
            log: (...args: RuntimeValue[]) => {
                const output = args.map(arg => this.valueToString(arg)).join(' ');
                console.log(output);
                return undefined;
            }
        };

        this.globalEnvironment.declare('console', 'var', consoleObj);
    }

    /**
     * 将值转换为字符串（用于输出）
     */
    private valueToString(value: RuntimeValue): string {
        if (value === null) {
            return 'null';
        }
        if (value === undefined) {
            return 'undefined';
        }
        if (typeof value === 'string') {
            return value;
        }
        if (typeof value === 'object' && value !== null && (value as FunctionValue).type === 'function') {
            return '[Function]';
        }
        return String(value);
    }
}
