import { SyntaxError } from '../errors';
import {
    AssignmentExpression,
    BinaryExpression,
    BlockStatement,
    BooleanLiteral,
    CallExpression,
    Expression,
    ExpressionStatement,
    FunctionDeclaration,
    Identifier,
    IfStatement,
    MemberExpression,
    NullLiteral,
    NumericLiteral,
    Position,
    Program,
    ReturnStatement,
    Statement,
    StringLiteral,
    Token,
    TokenType,
    UndefinedLiteral,
    VariableDeclaration,
    VariableDeclarator
} from '../types';

/**
 * 语法分析器类
 */
export class Parser {
    private tokens: Token[];
    private current: number = 0;

    constructor(tokens: Token[]) {
        this.tokens = tokens;
    }

    /**
     * 解析程序
     */
    public parse(): Program {
        const body: Statement[] = [];

        while (!this.isAtEnd()) {
            const stmt = this.parseStatement();
            if (stmt) {
                body.push(stmt);
            }
        }

        return {
            type: 'Program',
            body,
            loc: {
                start: { line: 1, column: 1 },
                end: this.getCurrentPosition()
            }
        };
    }

    /**
     * 解析语句
     */
    private parseStatement(): Statement {
        try {
            // 变量声明
            if (this.match(TokenType.VAR, TokenType.LET, TokenType.CONST)) {
                return this.parseVariableDeclaration();
            }

            // 函数声明
            if (this.match(TokenType.FUNCTION)) {
                return this.parseFunctionDeclaration();
            }

            // 返回语句
            if (this.match(TokenType.RETURN)) {
                return this.parseReturnStatement();
            }

            // 条件语句
            if (this.match(TokenType.IF)) {
                return this.parseIfStatement();
            }

            // 块语句
            if (this.check(TokenType.LEFT_BRACE)) {
                return this.parseBlockStatement();
            }

            // 表达式语句
            return this.parseExpressionStatement();
        } catch (error) {
            // 错误恢复：跳到下一个语句开始
            this.synchronize();
            throw error;
        }
    }

    /**
     * 解析变量声明
     */
    private parseVariableDeclaration(): VariableDeclaration {
        const startPos = this.previous().position;
        const kind = this.previous().value as 'var' | 'let' | 'const';
        const declarations: VariableDeclarator[] = [];

        do {
            const id = this.parseIdentifier();
            let init: Expression | undefined;

            if (this.match(TokenType.ASSIGN)) {
                init = this.parseExpression();
            } else if (kind === 'const') {
                throw new SyntaxError('const声明必须有初始值', id.loc?.start);
            }

            declarations.push({
                type: 'VariableDeclarator',
                id,
                init: init,
                loc: {
                    start: id.loc!.start,
                    end: init?.loc?.end || id.loc!.end
                }
            });
        } while (this.match(TokenType.COMMA));

        this.consume(TokenType.SEMICOLON, '变量声明后应有分号');

        return {
            type: 'VariableDeclaration',
            kind,
            declarations,
            loc: {
                start: startPos,
                end: this.previous().position
            }
        };
    }

    /**
     * 解析函数声明
     */
    private parseFunctionDeclaration(): FunctionDeclaration {
        const startPos = this.previous().position;
        const id = this.parseIdentifier();

        this.consume(TokenType.LEFT_PAREN, '函数名后应有左括号');

        const params: Identifier[] = [];
        if (!this.check(TokenType.RIGHT_PAREN)) {
            do {
                params.push(this.parseIdentifier());
            } while (this.match(TokenType.COMMA));
        }

        this.consume(TokenType.RIGHT_PAREN, '参数列表后应有右括号');
        const body = this.parseBlockStatement();

        return {
            type: 'FunctionDeclaration',
            id,
            params,
            body,
            loc: {
                start: startPos,
                end: body.loc!.end
            }
        };
    }

    /**
     * 解析返回语句
     */
    private parseReturnStatement(): ReturnStatement {
        const startPos = this.previous().position;
        let argument: Expression | undefined;

        if (!this.check(TokenType.SEMICOLON) && !this.isAtEnd()) {
            argument = this.parseExpression();
        }

        this.consume(TokenType.SEMICOLON, 'return语句后应有分号');

        return {
            type: 'ReturnStatement',
            argument: argument,
            loc: {
                start: startPos,
                end: this.previous().position
            }
        };
    }

    /**
     * 解析条件语句
     */
    private parseIfStatement(): IfStatement {
        const startPos = this.previous().position;

        this.consume(TokenType.LEFT_PAREN, 'if关键字后应有左括号');
        const test = this.parseExpression();
        this.consume(TokenType.RIGHT_PAREN, 'if条件后应有右括号');

        const consequent = this.parseStatement();
        let alternate: Statement | undefined;

        if (this.match(TokenType.ELSE)) {
            alternate = this.parseStatement();
        }

        return {
            type: 'IfStatement',
            test,
            consequent,
            alternate: alternate,
            loc: {
                start: startPos,
                end: alternate?.loc?.end || consequent.loc!.end
            }
        };
    }

    /**
     * 解析块语句
     */
    private parseBlockStatement(): BlockStatement {
        const startPos = this.getCurrentPosition();
        this.consume(TokenType.LEFT_BRACE, '块语句应以左大括号开始');

        const body: Statement[] = [];
        while (!this.check(TokenType.RIGHT_BRACE) && !this.isAtEnd()) {
            body.push(this.parseStatement());
        }

        this.consume(TokenType.RIGHT_BRACE, '块语句应以右大括号结束');

        return {
            type: 'BlockStatement',
            body,
            loc: {
                start: startPos,
                end: this.previous().position
            }
        };
    }

    /**
     * 解析表达式语句
     */
    private parseExpressionStatement(): ExpressionStatement {
        const expression = this.parseExpression();
        this.consume(TokenType.SEMICOLON, '表达式语句后应有分号');

        return {
            type: 'ExpressionStatement',
            expression,
            loc: expression.loc
        };
    }

    /**
     * 解析表达式
     */
    private parseExpression(): Expression {
        return this.parseAssignment();
    }

    /**
     * 解析赋值表达式
     */
    private parseAssignment(): Expression {
        const expr = this.parseLogicalOr();

        if (this.match(TokenType.ASSIGN)) {
            const operator = this.previous().value;
            const right = this.parseAssignment();

            if (expr.type !== 'Identifier') {
                throw new SyntaxError('赋值表达式的左侧必须是标识符', expr.loc?.start);
            }

            return {
                type: 'AssignmentExpression',
                operator,
                left: expr,
                right,
                loc: {
                    start: expr.loc!.start,
                    end: right.loc!.end
                }
            } as AssignmentExpression;
        }

        return expr;
    }

    /**
     * 解析逻辑或表达式（暂时跳过，直接到比较）
     */
    private parseLogicalOr(): Expression {
        return this.parseEquality();
    }

    /**
     * 解析相等性比较
     */
    private parseEquality(): Expression {
        let expr = this.parseComparison();

        while (this.match(TokenType.EQUAL, TokenType.NOT_EQUAL)) {
            const operator = this.previous().value;
            const right = this.parseComparison();

            expr = {
                type: 'BinaryExpression',
                operator,
                left: expr,
                right,
                loc: {
                    start: expr.loc!.start,
                    end: right.loc!.end
                }
            } as BinaryExpression;
        }

        return expr;
    }

    /**
     * 解析比较表达式
     */
    private parseComparison(): Expression {
        let expr = this.parseAddition();

        while (this.match(TokenType.GREATER_THAN, TokenType.GREATER_EQUAL,
            TokenType.LESS_THAN, TokenType.LESS_EQUAL)) {
            const operator = this.previous().value;
            const right = this.parseAddition();

            expr = {
                type: 'BinaryExpression',
                operator,
                left: expr,
                right,
                loc: {
                    start: expr.loc!.start,
                    end: right.loc!.end
                }
            } as BinaryExpression;
        }

        return expr;
    }

    /**
     * 解析加减表达式
     */
    private parseAddition(): Expression {
        let expr = this.parseMultiplication();

        while (this.match(TokenType.PLUS, TokenType.MINUS)) {
            const operator = this.previous().value;
            const right = this.parseMultiplication();

            expr = {
                type: 'BinaryExpression',
                operator,
                left: expr,
                right,
                loc: {
                    start: expr.loc!.start,
                    end: right.loc!.end
                }
            } as BinaryExpression;
        }

        return expr;
    }

    /**
     * 解析乘除模表达式
     */
    private parseMultiplication(): Expression {
        let expr = this.parseUnary();

        while (this.match(TokenType.MULTIPLY, TokenType.DIVIDE, TokenType.MODULO)) {
            const operator = this.previous().value;
            const right = this.parseUnary();

            expr = {
                type: 'BinaryExpression',
                operator,
                left: expr,
                right,
                loc: {
                    start: expr.loc!.start,
                    end: right.loc!.end
                }
            } as BinaryExpression;
        }

        return expr;
    }

    /**
     * 解析一元表达式（暂时跳过）
     */
    private parseUnary(): Expression {
        return this.parseCall();
    }

    /**
     * 解析函数调用和成员访问
     */
    private parseCall(): Expression {
        let expr = this.parsePrimary();

        while (true) {
            if (this.match(TokenType.LEFT_PAREN)) {
                expr = this.finishCall(expr);
            } else if (this.match(TokenType.DOT)) {
                const property = this.parseIdentifier();
                expr = {
                    type: 'MemberExpression',
                    object: expr,
                    property,
                    computed: false,
                    loc: {
                        start: expr.loc!.start,
                        end: property.loc!.end
                    }
                } as MemberExpression;
            } else {
                break;
            }
        }

        return expr;
    }

    /**
     * 完成函数调用解析
     */
    private finishCall(callee: Expression): CallExpression {
        const args: Expression[] = [];

        if (!this.check(TokenType.RIGHT_PAREN)) {
            do {
                args.push(this.parseExpression());
            } while (this.match(TokenType.COMMA));
        }

        const rightParen = this.consume(TokenType.RIGHT_PAREN, '函数调用后应有右括号');

        return {
            type: 'CallExpression',
            callee,
            arguments: args,
            loc: {
                start: callee.loc!.start,
                end: rightParen.position
            }
        };
    }

    /**
     * 解析主要表达式
     */
    private parsePrimary(): Expression {
        // 数字字面量
        if (this.match(TokenType.NUMBER)) {
            const token = this.previous();
            return {
                type: 'NumericLiteral',
                value: parseFloat(token.value),
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as NumericLiteral;
        }

        // 字符串字面量
        if (this.match(TokenType.STRING)) {
            const token = this.previous();
            return {
                type: 'StringLiteral',
                value: token.value,
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as StringLiteral;
        }

        // 布尔字面量
        if (this.match(TokenType.TRUE, TokenType.FALSE)) {
            const token = this.previous();
            return {
                type: 'BooleanLiteral',
                value: token.value === 'true',
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as BooleanLiteral;
        }

        // null字面量
        if (this.match(TokenType.NULL)) {
            const token = this.previous();
            return {
                type: 'NullLiteral',
                value: null,
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as NullLiteral;
        }

        // undefined字面量
        if (this.match(TokenType.UNDEFINED)) {
            const token = this.previous();
            return {
                type: 'UndefinedLiteral',
                value: undefined,
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as UndefinedLiteral;
        }

        // 标识符
        if (this.match(TokenType.IDENTIFIER)) {
            const token = this.previous();
            return {
                type: 'Identifier',
                name: token.value,
                loc: {
                    start: token.position,
                    end: token.position
                }
            } as Identifier;
        }

        // 括号表达式
        if (this.match(TokenType.LEFT_PAREN)) {
            const expr = this.parseExpression();
            this.consume(TokenType.RIGHT_PAREN, '表达式后应有右括号');
            return expr;
        }

        throw new SyntaxError(`意外的标记: ${this.peek().value}`, this.peek().position);
    }

    /**
     * 解析标识符
     */
    private parseIdentifier(): Identifier {
        const token = this.consume(TokenType.IDENTIFIER, '期望标识符');
        return {
            type: 'Identifier',
            name: token.value,
            loc: {
                start: token.position,
                end: token.position
            }
        };
    }

    /**
     * 检查当前词法单元是否匹配给定类型之一
     */
    private match(...types: TokenType[]): boolean {
        for (const type of types) {
            if (this.check(type)) {
                this.advance();
                return true;
            }
        }
        return false;
    }

    /**
     * 检查当前词法单元是否为给定类型
     */
    private check(type: TokenType): boolean {
        if (this.isAtEnd()) return false;
        return this.peek().type === type;
    }

    /**
     * 前进到下一个词法单元
     */
    private advance(): Token {
        if (!this.isAtEnd()) this.current++;
        return this.previous();
    }

    /**
     * 检查是否到达末尾
     */
    private isAtEnd(): boolean {
        return this.peek().type === TokenType.EOF;
    }

    /**
     * 查看当前词法单元
     */
    private peek(): Token {
        return this.tokens[this.current];
    }

    /**
     * 获取前一个词法单元
     */
    private previous(): Token {
        return this.tokens[this.current - 1];
    }

    /**
     * 消费指定类型的词法单元
     */
    private consume(type: TokenType, message: string): Token {
        if (this.check(type)) return this.advance();

        throw new SyntaxError(message, this.peek().position);
    }

    /**
     * 错误恢复：同步到下一个语句
     */
    private synchronize(): void {
        this.advance();

        while (!this.isAtEnd()) {
            if (this.previous().type === TokenType.SEMICOLON) return;

            switch (this.peek().type) {
                case TokenType.VAR:
                case TokenType.LET:
                case TokenType.CONST:
                case TokenType.FUNCTION:
                case TokenType.IF:
                case TokenType.RETURN:
                    return;
            }

            this.advance();
        }
    }

    /**
     * 获取当前位置
     */
    private getCurrentPosition(): Position {
        return this.peek().position;
    }
}
