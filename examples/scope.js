// 作用域和变量提升示例

// 全局变量
var globalVar = "我是全局变量";

function testScope() {
    // 局部变量
    var localVar = "我是局部变量";

    console.log("在函数内部:");
    console.log("globalVar =", globalVar);
    console.log("localVar =", localVar);

    // 修改全局变量
    globalVar = "全局变量被修改了";
}

console.log("调用函数前:");
console.log("globalVar =", globalVar);

testScope();

console.log("调用函数后:");
console.log("globalVar =", globalVar);

// 函数参数作用域
function parameterScope(param) {
    console.log("参数值:", param);
    param = "参数被修改";
    console.log("修改后的参数值:", param);
}

var originalValue = "原始值";
console.log("调用前的值:", originalValue);
parameterScope(originalValue);
console.log("调用后的值:", originalValue);

// 嵌套作用域
function outerFunction() {
    var outerVar = "外层变量";

    function innerFunction() {
        var innerVar = "内层变量";
        console.log("在内层函数中:");
        console.log("outerVar =", outerVar);
        console.log("innerVar =", innerVar);
    }

    console.log("在外层函数中:");
    console.log("outerVar =", outerVar);

    innerFunction();
}

outerFunction();
