use anyhow::Result;
use wasmtime::{Instance, Memory, Store};

/// AssemblyScript represents strings as UTF-16 in linear memory prefixed with a 4-byte length.
pub fn run(store: &mut Store<()>, instance: &Instance, memory: &Memory) -> Result<()> {
    println!("--- 2. STRINGS & MEMORY LOWERING/LIFTING ---");
    let new_fn = instance.get_typed_func::<(i32, i32), i32>(&mut *store, "__new")?;
    let greet_fn = instance.get_typed_func::<i32, i32>(&mut *store, "greet")?;

    let name = "Rustacean";
    let utf16_units: Vec<u16> = name.encode_utf16().collect();
    let byte_length = (utf16_units.len() * 2) as i32;

    // Step A: Allocate memory in AssemblyScript heap: __new(byteLength, classId=2 for String)
    let str_ptr = new_fn.call(&mut *store, (byte_length, 2))? as usize;

    // Step B: Write UTF-16 bytes into Wasm linear memory
    {
        let mem_data = memory.data_mut(&mut *store);
        for (i, unit) in utf16_units.iter().enumerate() {
            let offset = str_ptr + (i * 2);
            let bytes = unit.to_le_bytes();
            mem_data[offset] = bytes[0];
            mem_data[offset + 1] = bytes[1];
        }
    }

    // Step C: Call greet(ptr)
    let ret_ptr = greet_fn.call(&mut *store, str_ptr as i32)? as usize;

    // Step D: Read returned UTF-16 string (prefix length is stored at ret_ptr - 4)
    let ret_str = {
        let mem_data = memory.data(&*store);
        let len_bytes = [
            mem_data[ret_ptr - 4],
            mem_data[ret_ptr - 3],
            mem_data[ret_ptr - 2],
            mem_data[ret_ptr - 1],
        ];
        let ret_len = u32::from_le_bytes(len_bytes) as usize / 2;
        let mut u16_buf = Vec::with_capacity(ret_len);
        for i in 0..ret_len {
            let offset = ret_ptr + (i * 2);
            let u16_val = u16::from_le_bytes([mem_data[offset], mem_data[offset + 1]]);
            u16_buf.push(u16_val);
        }
        String::from_utf16_lossy(&u16_buf)
    };

    println!("  Input:  \"{}\"", name);
    println!("  Output: \"{}\"\n", ret_str);
    Ok(())
}
