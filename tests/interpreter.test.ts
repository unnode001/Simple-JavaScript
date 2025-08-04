import { Interpreter } from '../src/index';

describe('Interpreter', () => {
    let interpreter: Interpreter;

    beforeEach(() => {
        interpreter = new Interpreter();
    });

    describe('基本算术运算', () => {
        test('加法运算', () => {
            const result = interpreter.execute('5 + 3;');
            expect(result).toBe(8);
        });

        test('减法运算', () => {
            const result = interpreter.execute('10 - 4;');
            expect(result).toBe(6);
        });

        test('乘法运算', () => {
            const result = interpreter.execute('6 * 7;');
            expect(result).toBe(42);
        });

        test('除法运算', () => {
            const result = interpreter.execute('15 / 3;');
            expect(result).toBe(5);
        });

        test('取模运算', () => {
            const result = interpreter.execute('17 % 5;');
            expect(result).toBe(2);
        });

        test('复杂表达式', () => {
            const result = interpreter.execute('2 + 3 * 4 - 1;');
            expect(result).toBe(13); // 2 + 12 - 1 = 13
        });
    });

    describe('变量声明和赋值', () => {
        test('var声明', () => {
            const result = interpreter.execute(`
        var x = 10;
        x;
      `);
            expect(result).toBe(10);
        });

        test('let声明', () => {
            const result = interpreter.execute(`
        let y = 20;
        y;
      `);
            expect(result).toBe(20);
        });

        test('const声明', () => {
            const result = interpreter.execute(`
        const z = 30;
        z;
      `);
            expect(result).toBe(30);
        });

        test('变量赋值', () => {
            const result = interpreter.execute(`
        var a = 5;
        a = 10;
        a;
      `);
            expect(result).toBe(10);
        });

        test('变量用于表达式', () => {
            const result = interpreter.execute(`
        var a = 5;
        var b = 3;
        a + b;
      `);
            expect(result).toBe(8);
        });
    });

    describe('条件语句', () => {
        test('if语句 - 条件为真', () => {
            const result = interpreter.execute(`
        var result = 0;
        if (5 > 3) {
          result = 1;
        }
        result;
      `);
            expect(result).toBe(1);
        });

        test('if语句 - 条件为假', () => {
            const result = interpreter.execute(`
        var result = 0;
        if (2 > 5) {
          result = 1;
        }
        result;
      `);
            expect(result).toBe(0);
        });

        test('if-else语句', () => {
            const result = interpreter.execute(`
        var result = 0;
        if (2 > 5) {
          result = 1;
        } else {
          result = 2;
        }
        result;
      `);
            expect(result).toBe(2);
        });
    });

    describe('函数', () => {
        test('函数声明和调用', () => {
            const result = interpreter.execute(`
        function add(a, b) {
          return a + b;
        }
        add(5, 3);
      `);
            expect(result).toBe(8);
        });

        test('无参数函数', () => {
            const result = interpreter.execute(`
        function getValue() {
          return 42;
        }
        getValue();
      `);
            expect(result).toBe(42);
        });

        test('函数中的局部变量', () => {
            const result = interpreter.execute(`
        function test() {
          var local = 10;
          return local * 2;
        }
        test();
      `);
            expect(result).toBe(20);
        });
    });

    describe('比较运算', () => {
        test('相等比较', () => {
            expect(interpreter.execute('5 == 5;')).toBe(true);
            expect(interpreter.execute('5 == 3;')).toBe(false);
        });

        test('不等比较', () => {
            expect(interpreter.execute('5 != 3;')).toBe(true);
            expect(interpreter.execute('5 != 5;')).toBe(false);
        });

        test('大小比较', () => {
            expect(interpreter.execute('5 > 3;')).toBe(true);
            expect(interpreter.execute('3 > 5;')).toBe(false);
            expect(interpreter.execute('5 < 3;')).toBe(false);
            expect(interpreter.execute('3 < 5;')).toBe(true);
            expect(interpreter.execute('5 >= 5;')).toBe(true);
            expect(interpreter.execute('5 <= 5;')).toBe(true);
        });
    });

    describe('字符串操作', () => {
        test('字符串字面量', () => {
            const result = interpreter.execute('"hello";');
            expect(result).toBe('hello');
        });

        test('字符串连接', () => {
            const result = interpreter.execute('"hello" + " " + "world";');
            expect(result).toBe('hello world');
        });

        test('数字与字符串连接', () => {
            const result = interpreter.execute('5 + " items";');
            expect(result).toBe('5 items');
        });
    });

    describe('作用域', () => {
        test('全局和局部作用域', () => {
            const result = interpreter.execute(`
        var global = 10;
        function test() {
          var local = 20;
          return global + local;
        }
        test();
      `);
            expect(result).toBe(30);
        });

        test('函数参数覆盖外部变量', () => {
            const result = interpreter.execute(`
        var x = 10;
        function test(x) {
          return x * 2;
        }
        test(5);
      `);
            expect(result).toBe(10);
        });
    });
});
