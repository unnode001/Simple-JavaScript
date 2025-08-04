import { Lexer } from '../src/lexer';
import { TokenType } from '../src/types';

describe('Lexer', () => {
    describe('数字字面量', () => {
        test('应该正确解析整数', () => {
            const lexer = new Lexer('123');
            const tokens = lexer.tokenize();

            expect(tokens).toEqual([
                {
                    type: TokenType.NUMBER,
                    value: '123',
                    position: { line: 1, column: 1 }
                },
                {
                    type: TokenType.EOF,
                    value: '',
                    position: { line: 1, column: 4 }
                }
            ]);
        });

        test('应该正确解析小数', () => {
            const lexer = new Lexer('123.45');
            const tokens = lexer.tokenize();

            expect(tokens).toEqual([
                {
                    type: TokenType.NUMBER,
                    value: '123.45',
                    position: { line: 1, column: 1 }
                },
                {
                    type: TokenType.EOF,
                    value: '',
                    position: { line: 1, column: 7 }
                }
            ]);
        });
    });

    describe('字符串字面量', () => {
        test('应该正确解析双引号字符串', () => {
            const lexer = new Lexer('"hello"');
            const tokens = lexer.tokenize();

            expect(tokens).toEqual([
                {
                    type: TokenType.STRING,
                    value: 'hello',
                    position: { line: 1, column: 1 }
                },
                {
                    type: TokenType.EOF,
                    value: '',
                    position: { line: 1, column: 8 }
                }
            ]);
        });

        test('应该正确解析单引号字符串', () => {
            const lexer = new Lexer("'world'");
            const tokens = lexer.tokenize();

            expect(tokens).toEqual([
                {
                    type: TokenType.STRING,
                    value: 'world',
                    position: { line: 1, column: 1 }
                },
                {
                    type: TokenType.EOF,
                    value: '',
                    position: { line: 1, column: 8 }
                }
            ]);
        });
    });

    describe('标识符和关键字', () => {
        test('应该正确识别变量标识符', () => {
            const lexer = new Lexer('myVariable');
            const tokens = lexer.tokenize();

            expect(tokens[0]).toEqual({
                type: TokenType.IDENTIFIER,
                value: 'myVariable',
                position: { line: 1, column: 1 }
            });
        });

        test('应该正确识别关键字', () => {
            const lexer = new Lexer('var let const function');
            const tokens = lexer.tokenize();

            expect(tokens[0].type).toBe(TokenType.VAR);
            expect(tokens[1].type).toBe(TokenType.LET);
            expect(tokens[2].type).toBe(TokenType.CONST);
            expect(tokens[3].type).toBe(TokenType.FUNCTION);
        });
    });

    describe('运算符', () => {
        test('应该正确识别算术运算符', () => {
            const lexer = new Lexer('+ - * / %');
            const tokens = lexer.tokenize();

            expect(tokens[0].type).toBe(TokenType.PLUS);
            expect(tokens[1].type).toBe(TokenType.MINUS);
            expect(tokens[2].type).toBe(TokenType.MULTIPLY);
            expect(tokens[3].type).toBe(TokenType.DIVIDE);
            expect(tokens[4].type).toBe(TokenType.MODULO);
        });

        test('应该正确识别比较运算符', () => {
            const lexer = new Lexer('== != < > <= >=');
            const tokens = lexer.tokenize();

            expect(tokens[0].type).toBe(TokenType.EQUAL);
            expect(tokens[1].type).toBe(TokenType.NOT_EQUAL);
            expect(tokens[2].type).toBe(TokenType.LESS_THAN);
            expect(tokens[3].type).toBe(TokenType.GREATER_THAN);
            expect(tokens[4].type).toBe(TokenType.LESS_EQUAL);
            expect(tokens[5].type).toBe(TokenType.GREATER_EQUAL);
        });
    });

    describe('注释处理', () => {
        test('应该忽略行注释', () => {
            const lexer = new Lexer('123 // 这是注释\n456');
            const tokens = lexer.tokenize();

            expect(tokens[0].type).toBe(TokenType.NUMBER);
            expect(tokens[0].value).toBe('123');
            expect(tokens[1].type).toBe(TokenType.NUMBER);
            expect(tokens[1].value).toBe('456');
        });

        test('应该忽略块注释', () => {
            const lexer = new Lexer('123 /* 这是块注释 */ 456');
            const tokens = lexer.tokenize();

            expect(tokens[0].type).toBe(TokenType.NUMBER);
            expect(tokens[0].value).toBe('123');
            expect(tokens[1].type).toBe(TokenType.NUMBER);
            expect(tokens[1].value).toBe('456');
        });
    });
});
