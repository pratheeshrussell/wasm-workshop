use anyhow::{Context, Result};
use wasmtime::{Instance, Store};

pub fn run(store: &mut Store<()>, instance: &Instance) -> Result<()> {
    println!("--- 4. GLOBALS (State Preserved Inside Module) ---");
    let inc_fn = instance.get_typed_func::<(), i32>(&mut *store, "increment")?;
    let reset_fn = instance.get_typed_func::<(), i32>(&mut *store, "resetCounter")?;
    let global_counter = instance
        .get_global(&mut *store, "counter")
        .context("Failed to find 'counter' global")?;

    println!("  Initial global value: {}", global_counter.get(&mut *store).i32().unwrap());
    println!("  Calling increment() -> {}", inc_fn.call(&mut *store, ())?);
    println!("  Calling increment() -> {}", inc_fn.call(&mut *store, ())?);
    println!("  Global value read by host: {}", global_counter.get(&mut *store).i32().unwrap());
    println!("  Calling resetCounter() -> {}", reset_fn.call(&mut *store, ())?);
    println!();
    Ok(())
}
