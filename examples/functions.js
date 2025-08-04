// 函数定义和调用示例

// 简单函数
function greet(name) {
    return "Hello, " + name + "!";
}

console.log(greet("Alice"));
console.log(greet("Bob"));

// 计算函数
function add(x, y) {
    return x + y;
}

function multiply(x, y) {
    return x * y;
}

function factorial(n) {
    if (n <= 1) {
        return 1;
    } else {
        return n * factorial(n - 1);
    }
}

var result1 = add(10, 20);
var result2 = multiply(3, 4);
var result3 = factorial(5);

console.log("10 + 20 =", result1);
console.log("3 * 4 =", result2);
console.log("5! =", result3);

// 函数作为值
function square(x) {
    return x * x;
}

console.log("square(4) =", square(4));
console.log("square(7) =", square(7));
