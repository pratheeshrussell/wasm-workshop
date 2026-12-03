mod concepts;

use anyhow::{Context, Result};
use std::path::Path;
use wasmtime::*;

fn main() -> Result<()> {
    println!("========================================================");
    println!("🦀 WebAssembly Core Concepts Demo in Rust (Wasmtime Host)");
    println!("========================================================\n");

    let wasm_path = Path::new("../build/release.wasm");
    let (mut store, instance, memory) = setup_wasm_instance(wasm_path)?;

    // Each concept is implemented in its own dedicated file under src/concepts/
    concepts::numbers::run(&mut store, &instance)?;
    concepts::strings::run(&mut store, &instance, &memory)?;
    concepts::imports::run(&mut store, &instance)?;
    concepts::globals::run(&mut store, &instance)?;
    concepts::memory::run(&mut store, &instance, &memory)?;
    concepts::growth::run(&mut store, &instance, &memory)?;

    println!("🎉 All 6 WebAssembly Core Concepts executed successfully from Rust!");
    Ok(())
}

/// Sets up the Wasmtime Engine, Linker (with host imports), and instantiates the module.
fn setup_wasm_instance(wasm_path: &Path) -> Result<(Store<()>, Instance, Memory)> {
    println!("📦 Loading Wasm module from: {:?}\n", wasm_path);

    let engine = Engine::default();
    let mut store = Store::new(&engine, ());

    let module = Module::from_file(&engine, wasm_path)
        .with_context(|| format!("Failed to read Wasm file from {:?}", wasm_path))?;

    let mut linker = Linker::new(&engine);

    // Host Import 1: logFromWasm(i32) -> void
    linker.func_wrap("env", "logFromWasm", |_caller: Caller<'_, ()>, code: i32| {
        println!("  [Rust Host Callback] 📣 Received code from Wasm: {}", code);
    })?;

    // Host Import 2: abort(msg, file, line, col) -> void
    linker.func_wrap(
        "env",
        "abort",
        |_caller: Caller<'_, ()>, msg: i32, file: i32, line: i32, col: i32| {
            eprintln!(
                "  [Rust Host Abort] Wasm aborted at line {}:{} (msg={}, file={})",
                line, col, msg, file
            );
        },
    )?;

    let instance = linker.instantiate(&mut store, &module)?;
    let memory = instance
        .get_memory(&mut store, "memory")
        .context("Failed to find 'memory' export")?;

    Ok((store, instance, memory))
}
