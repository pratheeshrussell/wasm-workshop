# C Program to demonstrate registers

## Compile

```bash
gcc -g -O0 main.c -o add
```

## gdb

```bash
gdb ./add
# set breakpoint in add function
(gdb) break add
# set layout
# layout of the code and registers will be shown in different panes
(gdb) layout asm
(gdb) layout regs
# run the app
(gdb) run
# it will break at start of add function
# type ni to step through the code
(gdb) ni
# watch how registers change
(gdb) finish
(gdb) info registers eax
```