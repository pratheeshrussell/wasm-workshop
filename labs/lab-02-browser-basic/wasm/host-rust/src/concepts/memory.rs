use anyhow::Result;
use wasmtime::{Instance, Memory, Store};

/// AssemblyScript runtime class id for a raw `ArrayBuffer` (0 = Object, 1 = ArrayBuffer, 2 = String).
const ARRAY_BUFFER_ID: i32 = 1;

pub fn run(store: &mut Store<()>, instance: &Instance, memory: &Memory) -> Result<()> {
    println!("--- 5. LINEAR MEMORY (Raw Byte Manipulation) ---");
    let new_fn = instance.get_typed_func::<(i32, i32), i32>(&mut *store, "__new")?;
    let pin_fn = instance.get_typed_func::<i32, i32>(&mut *store, "__pin")?;
    let unpin_fn = instance.get_typed_func::<i32, ()>(&mut *store, "__unpin")?;
    let sum_mem_fn = instance.get_typed_func::<(i32, i32), i32>(&mut *store, "sumMemory")?;
    let sample_bytes: [u8; 5] = [10, 20, 30, 40, 50];

    // Don't write to a hard-coded address: low memory holds AssemblyScript's static data
    // (string literals start at ~1036) and its shadow stack. Ask the Wasm allocator for
    // a block instead, and pin it so the GC won't free/move it while the host uses it.
    let ptr = new_fn.call(&mut *store, (sample_bytes.len() as i32, ARRAY_BUFFER_ID))?;
    pin_fn.call(&mut *store, ptr)?;
    let offset = ptr as usize;

    // Write bytes directly into Wasm memory from the Rust host
    memory.data_mut(&mut *store)[offset..offset + sample_bytes.len()].copy_from_slice(&sample_bytes);
    println!("  Allocated {} bytes in the Wasm heap via __new -> ptr {}", sample_bytes.len(), offset);
    println!("  Rust host wrote bytes {:?} at offset {}", sample_bytes, offset);

    // Wasm calculates the sum directly from linear memory
    let total = sum_mem_fn.call(&mut *store, (ptr, sample_bytes.len() as i32))?;
    println!("  Wasm sumMemory({}, {}) calculated: {}", offset, sample_bytes.len(), total);

    // Release the block back to the GC
    unpin_fn.call(&mut *store, ptr)?;
    println!();
    Ok(())
}
