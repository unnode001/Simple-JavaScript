import { ErrorReporter, InterpreterError } from './errors';
import { Evaluator } from './evaluator';
import { Lexer } from './lexer';
import { Parser } from './parser';
import { RuntimeValue } from './types';

/**
 * JavaScript 解释器主类
 */
export class Interpreter {
    private errorReporter: ErrorReporter;
    private evaluator: Evaluator;

    constructor() {
        this.errorReporter = new ErrorReporter();
        this.evaluator = new Evaluator();
    }

    /**
     * 执行JavaScript源代码
     */
    public execute(source: string): RuntimeValue {
        try {
            // 清空之前的错误
            this.errorReporter.clearErrors();

            // 词法分析
            const lexer = new Lexer(source);
            const tokens = lexer.tokenize();

            // 语法分析
            const parser = new Parser(tokens);
            const ast = parser.parse();

            // 执行求值
            const result = this.evaluator.evaluate(ast);

            return result;
        } catch (error) {
            if (error instanceof InterpreterError) {
                this.errorReporter.addError(error);
                throw error;
            } else {
                // 处理非预期错误
                throw new Error(`内部错误: ${String(error)}`);
            }
        }
    }

    /**
     * 获取错误报告器
     */
    public getErrorReporter(): ErrorReporter {
        return this.errorReporter;
    }

    /**
     * 检查是否有错误
     */
    public hasErrors(): boolean {
        return this.errorReporter.hasErrors();
    }

    /**
     * 获取所有错误
     */
    public getErrors(): InterpreterError[] {
        return this.errorReporter.getErrors();
    }

    /**
     * 格式化所有错误
     */
    public formatErrors(): string {
        return this.errorReporter.formatErrors();
    }
}

// 导出主要组件
export { Environment } from './environment';
export * from './errors';
export { Evaluator } from './evaluator';
export { Lexer } from './lexer';
export { Parser } from './parser';
export * from './types';

