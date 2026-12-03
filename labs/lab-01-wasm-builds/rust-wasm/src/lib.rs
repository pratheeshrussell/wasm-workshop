// #![no_std]
// #[panic_handler]
// fn panic(_info: &core::panic::PanicInfo) -> ! {
//     core::arch::wasm32::unreachable()
// }

// Add exported function that performs 32-bit integer addition.
// In Rust, exporting to WebAssembly requires:
// 1. `#[no_mangle]` to preserve the exact function name in the export table.
// 2. `pub extern "C"` to use the standard C calling convention (ABI) recognized by Wasm runtimes.

#[no_mangle]
pub extern "C" fn Add(a: i32, b: i32) -> i32 {
    a + b
}
