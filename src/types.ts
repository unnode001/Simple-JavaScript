/**
 * 词法单元类型枚举
 */
export enum TokenType {
    // 字面量
    NUMBER = 'NUMBER',
    STRING = 'STRING',
    BOOLEAN = 'BOOLEAN',
    NULL = 'NULL',
    UNDEFINED = 'UNDEFINED',

    // 标识符
    IDENTIFIER = 'IDENTIFIER',

    // 关键字
    VAR = 'VAR',
    LET = 'LET',
    CONST = 'CONST',
    FUNCTION = 'FUNCTION',
    RETURN = 'RETURN',
    IF = 'IF',
    ELSE = 'ELSE',
    TRUE = 'TRUE',
    FALSE = 'FALSE',

    // 运算符
    PLUS = 'PLUS',           // +
    MINUS = 'MINUS',         // -
    MULTIPLY = 'MULTIPLY',   // *
    DIVIDE = 'DIVIDE',       // /
    MODULO = 'MODULO',       // %
    ASSIGN = 'ASSIGN',       // =

    // 比较运算符
    EQUAL = 'EQUAL',         // ==
    NOT_EQUAL = 'NOT_EQUAL', // !=
    LESS_THAN = 'LESS_THAN', // <
    GREATER_THAN = 'GREATER_THAN', // >
    LESS_EQUAL = 'LESS_EQUAL',     // <=
    GREATER_EQUAL = 'GREATER_EQUAL', // >=

    // 分隔符
    SEMICOLON = 'SEMICOLON',     // ;
    COMMA = 'COMMA',             // ,
    DOT = 'DOT',                 // .
    LEFT_PAREN = 'LEFT_PAREN',   // (
    RIGHT_PAREN = 'RIGHT_PAREN', // )
    LEFT_BRACE = 'LEFT_BRACE',   // {
    RIGHT_BRACE = 'RIGHT_BRACE', // }

    // 特殊标记
    EOF = 'EOF',               // 文件结束
    NEWLINE = 'NEWLINE'        // 换行符
}

/**
 * 位置信息接口
 */
export interface Position {
    line: number;
    column: number;
}

/**
 * 词法单元接口
 */
export interface Token {
    type: TokenType;
    value: string;
    position: Position;
}

/**
 * AST节点基类型
 */
export interface ASTNode {
    type: string;
    loc: {
        start: Position;
        end: Position;
    } | undefined;
}

/**
 * 程序根节点
 */
export interface Program extends ASTNode {
    type: 'Program';
    body: Statement[];
}

/**
 * 语句基类型
 */
export interface Statement extends ASTNode { }

/**
 * 表达式基类型
 */
export interface Expression extends ASTNode { }

/**
 * 字面量表达式
 */
export interface Literal extends Expression {
    value: string | number | boolean | null | undefined;
}

/**
 * 数字字面量
 */
export interface NumericLiteral extends Literal {
    type: 'NumericLiteral';
    value: number;
}

/**
 * 字符串字面量
 */
export interface StringLiteral extends Literal {
    type: 'StringLiteral';
    value: string;
}

/**
 * 布尔字面量
 */
export interface BooleanLiteral extends Literal {
    type: 'BooleanLiteral';
    value: boolean;
}

/**
 * 空值字面量
 */
export interface NullLiteral extends Literal {
    type: 'NullLiteral';
    value: null;
}

/**
 * 未定义字面量
 */
export interface UndefinedLiteral extends Literal {
    type: 'UndefinedLiteral';
    value: undefined;
}

/**
 * 标识符
 */
export interface Identifier extends Expression {
    type: 'Identifier';
    name: string;
}

/**
 * 二元表达式
 */
export interface BinaryExpression extends Expression {
    type: 'BinaryExpression';
    operator: string;
    left: Expression;
    right: Expression;
}

/**
 * 赋值表达式
 */
export interface AssignmentExpression extends Expression {
    type: 'AssignmentExpression';
    operator: string;
    left: Expression;
    right: Expression;
}

/**
 * 变量声明
 */
export interface VariableDeclaration extends Statement {
    type: 'VariableDeclaration';
    kind: 'var' | 'let' | 'const';
    declarations: VariableDeclarator[];
}

/**
 * 变量声明器
 */
export interface VariableDeclarator extends ASTNode {
    type: 'VariableDeclarator';
    id: Identifier;
    init: Expression | undefined;
}

/**
 * 函数声明
 */
export interface FunctionDeclaration extends Statement {
    type: 'FunctionDeclaration';
    id: Identifier | undefined;
    params: Identifier[];
    body: BlockStatement;
}

/**
 * 返回语句
 */
export interface ReturnStatement extends Statement {
    type: 'ReturnStatement';
    argument: Expression | undefined;
}

/**
 * 条件语句
 */
export interface IfStatement extends Statement {
    type: 'IfStatement';
    test: Expression;
    consequent: Statement;
    alternate: Statement | undefined;
}

/**
 * 块语句
 */
export interface BlockStatement extends Statement {
    type: 'BlockStatement';
    body: Statement[];
}

/**
 * 表达式语句
 */
export interface ExpressionStatement extends Statement {
    type: 'ExpressionStatement';
    expression: Expression;
}

/**
 * 函数调用表达式
 */
export interface CallExpression extends Expression {
    type: 'CallExpression';
    callee: Expression;
    arguments: Expression[];
}

/**
 * 成员表达式
 */
export interface MemberExpression extends Expression {
    type: 'MemberExpression';
    object: Expression;
    property: Expression;
    computed: boolean; // false for dot notation, true for bracket notation
}

/**
 * 函数值类型
 */
export interface FunctionValue {
    type: 'function';
    params: string[];
    body: Statement[];
    closure: Map<string, RuntimeValue>;
}

/**
 * 运行时值类型
 */
export type RuntimeValue = number | string | boolean | null | undefined | Function | FunctionValue | { [key: string]: RuntimeValue };
