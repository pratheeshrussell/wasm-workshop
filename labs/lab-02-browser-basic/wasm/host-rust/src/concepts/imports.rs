use anyhow::Result;
use wasmtime::{Instance, Store};

pub fn run(store: &mut Store<()>, instance: &Instance) -> Result<()> {
    println!("--- 3. HOST IMPORTS (Calling Rust from Wasm) ---");
    let trigger_import_fn = instance.get_typed_func::<i32, ()>(&mut *store, "triggerImport")?;

    println!("  Calling triggerImport(404) in Wasm:");
    trigger_import_fn.call(&mut *store, 404)?;
    println!();
    Ok(())
}
