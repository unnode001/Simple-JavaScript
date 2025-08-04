// 条件语句和比较运算示例

// 基本条件判断
var age = 18;

if (age >= 18) {
    console.log("你已成年");
} else {
    console.log("你还未成年");
}

// 数字比较
var x = 10;
var y = 20;

if (x > y) {
    console.log("x 大于 y");
} else if (x < y) {
    console.log("x 小于 y");
} else {
    console.log("x 等于 y");
}

// 条件函数
function max(a, b) {
    if (a > b) {
        return a;
    } else {
        return b;
    }
}

function min(a, b) {
    if (a < b) {
        return a;
    } else {
        return b;
    }
}

var num1 = 15;
var num2 = 25;

console.log("max(15, 25) =", max(num1, num2));
console.log("min(15, 25) =", min(num1, num2));

// 判断奇偶数
function isEven(n) {
    if (n % 2 == 0) {
        return true;
    } else {
        return false;
    }
}

var number = 7;
if (isEven(number)) {
    console.log(number, "是偶数");
} else {
    console.log(number, "是奇数");
}
