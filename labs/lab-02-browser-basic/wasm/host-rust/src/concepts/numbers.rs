use anyhow::Result;
use wasmtime::{Instance, Store};

pub fn run(store: &mut Store<()>, instance: &Instance) -> Result<()> {
    println!("--- 1. NUMBERS (Arithmetic) ---");
    let add_fn = instance.get_typed_func::<(i32, i32), i32>(&mut *store, "add")?;

    let (num_a, num_b) = (15, 27);
    let sum = add_fn.call(&mut *store, (num_a, num_b))?;
    println!("  add({}, {}) = {}\n", num_a, num_b, sum);
    Ok(())
}
