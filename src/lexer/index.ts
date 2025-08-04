import { LexicalError } from '../errors';
import { Position, Token, TokenType } from '../types';

/**
 * 词法分析器类
 */
export class Lexer {
    private source: string;
    private position: number = 0;
    private line: number = 1;
    private column: number = 1;

    // 关键字映射表
    private readonly keywords: Map<string, TokenType> = new Map([
        ['var', TokenType.VAR],
        ['let', TokenType.LET],
        ['const', TokenType.CONST],
        ['function', TokenType.FUNCTION],
        ['return', TokenType.RETURN],
        ['if', TokenType.IF],
        ['else', TokenType.ELSE],
        ['true', TokenType.TRUE],
        ['false', TokenType.FALSE],
        ['null', TokenType.NULL],
        ['undefined', TokenType.UNDEFINED]
    ]);

    constructor(source: string) {
        this.source = source;
    }

    /**
     * 将源代码转换为词法单元流
     */
    public tokenize(): Token[] {
        const tokens: Token[] = [];

        while (!this.isAtEnd()) {
            const token = this.scanToken();
            if (token) {
                tokens.push(token);
            }
        }

        // 添加EOF标记
        tokens.push({
            type: TokenType.EOF,
            value: '',
            position: this.getCurrentPosition()
        });

        return tokens;
    }

    /**
     * 扫描下一个词法单元
     */
    private scanToken(): Token | null {
        const startPosition = this.getCurrentPosition();
        const char = this.advance();

        switch (char) {
            // 空白字符
            case ' ':
            case '\r':
            case '\t':
                return null; // 忽略空白字符

            // 换行符
            case '\n':
                this.line++;
                this.column = 1;
                return null; // 忽略换行符

            // 单字符词法单元
            case '(':
                return this.createToken(TokenType.LEFT_PAREN, char, startPosition);
            case ')':
                return this.createToken(TokenType.RIGHT_PAREN, char, startPosition);
            case '{':
                return this.createToken(TokenType.LEFT_BRACE, char, startPosition);
            case '}':
                return this.createToken(TokenType.RIGHT_BRACE, char, startPosition);
            case ',':
                return this.createToken(TokenType.COMMA, char, startPosition);
            case '.':
                return this.createToken(TokenType.DOT, char, startPosition);
            case ';':
                return this.createToken(TokenType.SEMICOLON, char, startPosition);
            case '+':
                return this.createToken(TokenType.PLUS, char, startPosition);
            case '-':
                return this.createToken(TokenType.MINUS, char, startPosition);
            case '*':
                return this.createToken(TokenType.MULTIPLY, char, startPosition);
            case '/':
                // 检查是否是注释
                if (this.peek() === '/') {
                    this.skipLineComment();
                    return null;
                } else if (this.peek() === '*') {
                    this.skipBlockComment();
                    return null;
                }
                return this.createToken(TokenType.DIVIDE, char, startPosition);
            case '%':
                return this.createToken(TokenType.MODULO, char, startPosition);

            // 可能的双字符词法单元
            case '=':
                if (this.match('=')) {
                    return this.createToken(TokenType.EQUAL, '==', startPosition);
                }
                return this.createToken(TokenType.ASSIGN, char, startPosition);

            case '!':
                if (this.match('=')) {
                    return this.createToken(TokenType.NOT_EQUAL, '!=', startPosition);
                }
                throw new LexicalError(`意外的字符: '${char}'`, startPosition);

            case '<':
                if (this.match('=')) {
                    return this.createToken(TokenType.LESS_EQUAL, '<=', startPosition);
                }
                return this.createToken(TokenType.LESS_THAN, char, startPosition);

            case '>':
                if (this.match('=')) {
                    return this.createToken(TokenType.GREATER_EQUAL, '>=', startPosition);
                }
                return this.createToken(TokenType.GREATER_THAN, char, startPosition);

            // 字符串字面量
            case '"':
            case "'":
                return this.scanString(char, startPosition);

            // 默认情况
            default:
                // 数字
                if (this.isDigit(char)) {
                    return this.scanNumber(startPosition);
                }

                // 标识符和关键字
                if (this.isAlpha(char)) {
                    return this.scanIdentifier(startPosition);
                }

                throw new LexicalError(`意外的字符: '${char}'`, startPosition);
        }
    }

    /**
     * 扫描字符串字面量
     */
    private scanString(quote: string, startPosition: Position): Token {
        let value = '';

        while (!this.isAtEnd() && this.peek() !== quote) {
            if (this.peek() === '\n') {
                this.line++;
                this.column = 1;
            }

            // 处理转义字符
            if (this.peek() === '\\') {
                this.advance(); // 跳过反斜杠
                const escaped = this.advance();
                switch (escaped) {
                    case 'n':
                        value += '\n';
                        break;
                    case 't':
                        value += '\t';
                        break;
                    case 'r':
                        value += '\r';
                        break;
                    case '\\':
                        value += '\\';
                        break;
                    case '"':
                        value += '"';
                        break;
                    case "'":
                        value += "'";
                        break;
                    default:
                        value += escaped;
                }
            } else {
                value += this.advance();
            }
        }

        if (this.isAtEnd()) {
            throw new LexicalError('未结束的字符串', startPosition);
        }

        // 跳过结束引号
        this.advance();

        return this.createToken(TokenType.STRING, value, startPosition);
    }

    /**
     * 扫描数字字面量
     */
    private scanNumber(startPosition: Position): Token {
        let value = this.source[this.position - 1]; // 包含第一个数字

        // 扫描整数部分
        while (this.isDigit(this.peek())) {
            value += this.advance();
        }

        // 检查小数点
        if (this.peek() === '.' && this.isDigit(this.peekNext())) {
            value += this.advance(); // 添加小数点

            // 扫描小数部分
            while (this.isDigit(this.peek())) {
                value += this.advance();
            }
        }

        return this.createToken(TokenType.NUMBER, value, startPosition);
    }

    /**
     * 扫描标识符或关键字
     */
    private scanIdentifier(startPosition: Position): Token {
        let value = this.source[this.position - 1]; // 包含第一个字符

        while (this.isAlphaNumeric(this.peek())) {
            value += this.advance();
        }

        // 检查是否为关键字
        const tokenType = this.keywords.get(value) || TokenType.IDENTIFIER;

        return this.createToken(tokenType, value, startPosition);
    }

    /**
     * 跳过行注释
     */
    private skipLineComment(): void {
        while (this.peek() !== '\n' && !this.isAtEnd()) {
            this.advance();
        }
    }

    /**
     * 跳过块注释
     */
    private skipBlockComment(): void {
        this.advance(); // 跳过第二个 '/'

        while (!this.isAtEnd()) {
            if (this.peek() === '*' && this.peekNext() === '/') {
                this.advance(); // 跳过 '*'
                this.advance(); // 跳过 '/'
                break;
            }

            if (this.peek() === '\n') {
                this.line++;
                this.column = 1;
            }

            this.advance();
        }
    }

    /**
     * 创建词法单元
     */
    private createToken(type: TokenType, value: string, position: Position): Token {
        return {
            type,
            value,
            position
        };
    }

    /**
     * 前进一个字符并返回当前字符
     */
    private advance(): string {
        const char = this.source[this.position];
        this.position++;
        this.column++;
        return char;
    }

    /**
     * 查看当前字符但不前进
     */
    private peek(): string {
        if (this.isAtEnd()) return '\0';
        return this.source[this.position];
    }

    /**
     * 查看下一个字符但不前进
     */
    private peekNext(): string {
        if (this.position + 1 >= this.source.length) return '\0';
        return this.source[this.position + 1];
    }

    /**
     * 如果当前字符匹配预期字符则前进
     */
    private match(expected: string): boolean {
        if (this.isAtEnd()) return false;
        if (this.source[this.position] !== expected) return false;

        this.position++;
        this.column++;
        return true;
    }

    /**
     * 检查是否到达源代码末尾
     */
    private isAtEnd(): boolean {
        return this.position >= this.source.length;
    }

    /**
     * 检查字符是否为数字
     */
    private isDigit(char: string): boolean {
        return char >= '0' && char <= '9';
    }

    /**
     * 检查字符是否为字母
     */
    private isAlpha(char: string): boolean {
        return (char >= 'a' && char <= 'z') ||
            (char >= 'A' && char <= 'Z') ||
            char === '_';
    }

    /**
     * 检查字符是否为字母或数字
     */
    private isAlphaNumeric(char: string): boolean {
        return this.isAlpha(char) || this.isDigit(char);
    }

    /**
     * 获取当前位置信息
     */
    private getCurrentPosition(): Position {
        return {
            line: this.line,
            column: this.column
        };
    }
}
