#include <stdio.h>

/**
 * add:
 * On x86_64 (Linux System V AMD64 ABI):
 *   - 1st argument (a) is passed in register: %rdx
 *   - 2nd argument (b) is passed in register: %rax
 *   - Return value is returned in register:    %rax
 *
 * Compare with WebAssembly:
 *   Wasm has NO general-purpose hardware registers.
 *   Operands are pushed onto an evaluation stack:
 *     local.get $a   ;; push $a onto stack
 *     local.get $b   ;; push $b onto stack
 *     i32.add        ;; pop both, push sum
 */
__attribute__((noinline)) long long add(long long a, long long b) {
  return a + b;
}

int main(void) {
  // using long long type to use the full rax register
  // int would only use the lower 32 bits of the register
  long long num1 = 0;
  long long num2 = 0;

  printf("Enter first number: ");
  if (scanf("%lld", &num1) != 1) {
    fprintf(stderr, "Invalid input for first number.\n");
    return 1;
  }

  printf("Enter second number: ");
  if (scanf("%lld", &num2) != 1) {
    fprintf(stderr, "Invalid input for second number.\n");
    return 1;
  }

  /*
   * When calling add(num1, num2) in x86_64 assembly:
   *   mov %num1, %rdx   ; put 1st argument in %rdx
   *   mov %num2, %rax   ; put 2nd argument in %rax
   *   add %rdx, %rax    ; add %rdx to %rax, return value retrieved from %rax
   */
  long long result = add(num1, num2);

  printf("Result: %lld + %lld = %lld\n", num1, num2, result);

  return 0;
}
