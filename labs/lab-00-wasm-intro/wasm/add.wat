(module
   ;; 1. Import the JS function matching: importObject.env.logResult
   ;; (import "<module_name>" "<field_name>" (<type>))
  (import "env" "logResult" (func $logResult (param i32)))

  ;; Function: takes two 32-bit integers, returns their sum as a 32-bit integer
  (func $add (param $a i32) (param $b i32) (result i32)
    local.get $a    ;; Push first parameter onto the evaluation stack
    local.get $b    ;; Push second parameter onto the evaluation stack
    i32.add         ;; Pop two values from stack, compute sum, push result
  )

  (func $addAndLog (param $a i32) (param $b i32) (result i32)
    (local $sum i32)  ;; Local variable to hold the result

    ;; Get parameters
    local.get $a
    local.get $b
    call $add

    ;; Save result to local variable
    local.tee $sum
    call $logResult

    ;; Return sum
    local.get $sum
  )

  ;; Export the function with name "add" so the host environment can invoke it
  (export "add" (func $add))
  (export "addAndLog" (func $addAndLog))
)
