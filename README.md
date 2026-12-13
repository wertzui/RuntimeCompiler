<img src="logo/RuntimeCompiler-256.png" alt="RuntimeCompiler logo" width="96" />

# RuntimeCompiler
[![NuGet](https://img.shields.io/nuget/v/RuntimeCompiler.svg)](https://www.nuget.org/packages/RuntimeCompiler/)
[![NuGetDownloads](https://img.shields.io/nuget/dt/RuntimeCompiler.svg)](https://www.nuget.org/packages/RuntimeCompiler/)

Project page: <https://wertzui.github.io/RuntimeCompiler/>

`RuntimeCompiler` offers easy to use Methods which will compile C# code to an `Action` or `Func` at runtime.
It uses the Roslyn Compiler platform to achieve the outcome, so the result is just the same as if you had written code and compiled it down to a normal `Assembly`.

## Usage
### Basic
```
var action = Compiler.CompileAction("Console.WriteLine(\"Hello from my dynamic action!\");");
action(); // Output: Hello from my dynamic action!

var func = Compiler.CompileFunction<int>("1");
var result = func(); // result is 1

var greeterFunc = Compiler.CompileFunction<string, string>("\"Hello \" + it");
var greeting = greeterFunc("World"); // greeting is "Hello World"

var sumFunc = Compiler.CompileFunction<int, int, int>("x + y", new[] { "x", "y" });
var sum = sumFunc(1, 2); // sum is 3
```

### With method body
```
var methodBody = @"
for (int i = 0; i < times; i++)
{
    Console.WriteLine(""Hello "" + name);
}
";
var multiGreeter = Compiler.CompileAction<string, int>(methodBody, new [] { "name", "times" });
multiGreeter("World", 10); // outputs "Hello World" ten times
```

### Custom types
The `System` namespace and all namespaces from parameter or return types are automatically added as using statements and the appropriate Assemblies are automatically imported too.
If you need additional types (and usings), you can supply these as parameters.
```
namespace MyNamespace
{
    public class MyClass
    {
        public int Foo { get; set; }
    }
}

// ...

var methodBody = @"
var x = new MyClass();
x.Foo = 3;
Console.WriteLine(x.Foo);
";

var action = Compiler.CompileAction(methodBody, "using MyNamespace;");
action();

```

### Going deeper
If you ned even more control, you can use `Compiler.CompileMethod(...)` or `Compiler.CompileAssembly(...)`.

## Warning
With great power comes great responsibility!
This will inject code into your running application so it opens up a very high risk for attackers to compromise your systems.
Use it only in environments where you have full control over the inputs given.
You must never allow any unverified user input to be passed in!
