(module
  ;; Function: takes two 32-bit integers, returns their sum as a 32-bit integer
  (func $add (param $a i32) (param $b i32) (result i32)
    local.get $a    ;; Push first parameter onto the evaluation stack
    local.get $b    ;; Push second parameter onto the evaluation stack
    i32.add         ;; Pop two values from stack, compute sum, push result
  )

  ;; Export the function with name "add" so the host environment can invoke it
  (export "add" (func $add))
)
