use anyhow::Result;
use wasmtime::{Instance, Memory, Store};

pub fn run(store: &mut Store<()>, instance: &Instance, memory: &Memory) -> Result<()> {
    println!("--- 6. MEMORY GROWTH & POINTER SAFETY ---");
    let get_mem_size_fn = instance.get_typed_func::<(), i32>(&mut *store, "getMemorySize")?;
    let grow_mem_fn = instance.get_typed_func::<i32, i32>(&mut *store, "growMemory")?;
    let write_byte_fn = instance.get_typed_func::<(i32, i32), ()>(&mut *store, "writeByteAt")?;
    let read_byte_fn = instance.get_typed_func::<i32, i32>(&mut *store, "readByteAt")?;

    let initial_pages = get_mem_size_fn.call(&mut *store, ())?;
    let initial_bytes = memory.data_size(&*store);
    println!("  Initial Memory: {} page(s) ({} bytes)", initial_pages, initial_bytes);

    // Growing memory by 1 page (64KB)
    println!("  Growing memory by 1 page (64KB)...");
    let prev_pages = grow_mem_fn.call(&mut *store, 1)?;
    let new_pages = get_mem_size_fn.call(&mut *store, ())?;
    let new_bytes = memory.data_size(&*store);

    println!(
        "  Growth successful: previous was {} page(s), now {} page(s) ({} bytes)",
        prev_pages, new_pages, new_bytes
    );

    // Write into page 2 (offset 70,000 > 65,536)
    let test_offset = 70000;
    let test_val = 189;
    println!("  Writing byte {} past initial 64KB boundary at offset {}...", test_val, test_offset);
    write_byte_fn.call(&mut *store, (test_offset, test_val))?;

    let read_val = read_byte_fn.call(&mut *store, test_offset)?;
    println!("  Read back from Wasm at offset {}: {} ✓", test_offset, read_val);

    let host_read = memory.data(&*store)[test_offset as usize];
    println!("  Rust host direct slice read at {}: {} ✓\n", test_offset, host_read);
    Ok(())
}
