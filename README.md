# WebAssembly Workshop Lab Environment

This workspace includes a complete, pre-configured Docker lab environment containing tools, compilers, runtimes, and targets for WebAssembly development.

---

## 🚀 Quick Start

### 1. Start the Lab Environment
From the root directory:

```bash
docker compose up -d
```

The container starts in the background and stays running until you stop it.

### 2. Enter the Lab Environment
Drop into an interactive bash shell:

```bash
docker exec -it wasm-lab bash
```

The `./labs` folder is mounted at `/workspace/labs` inside the container. Any edits made in the container or on the host are automatically synchronized.

### 3. Stop the Lab Environment
When you are done:

```bash
docker compose down
```

---

## 🧰 Installed Toolchains & Utilities

| Category | Tool | Version / Command | Description |
|---|---|---|---|
| **Base System** | Ubuntu 24.04 LTS | Standard bash & CLI utilities | `build-essential`, `curl`, `git`, `tar`, `xz-utils`, `jq`, `nano` |
| **Node.js** | Node.js v22 LTS & npm | `node -v`, `npm -v` | JavaScript runtime & package manager |
| **AssemblyScript** | `asc`, `asinit` | `asc --version` | Compile TypeScript-like code to WebAssembly |
| **Preview Server** | `http-server` | `http-server -p 8080` | Local web server for testing browser wasm labs (mapped to port `8080` on host) |
| **Go** | Go 1.27 | `go version` | Supports `GOOS=js GOARCH=wasm` and `GOOS=wasip1 GOARCH=wasm` |
| **TinyGo** | TinyGo 0.42 | `tinygo version` | Compact Go compiler for Wasm/WASI (compatible with Go 1.27) |
| **Rust** | Rust 1.98+ & Cargo | `rustc --version`, `cargo --version` | Systems language for high-performance Wasm |
| **Rust Targets** | `wasm32-*` | `rustup target list --installed` | `wasm32-unknown-unknown`, `wasm32-wasip1`, `wasm32-wasip2` |
| **Rust Packaging** | `wasm-pack` | `wasm-pack --version` | Build & package Rust-generated Wasm for web/npm |
| **Wasm Runtimes** | `wasmtime` | `wasmtime --version` | Bytecode Alliance standalone Wasm/WASI runtime |
| | `wazero` | `wazero version` | Tetratelabs zero-dependency pure Go Wasm runtime |
| **Inspection & Tools** | `wasm-tools` | `wasm-tools --version` | Bytecode Alliance parse, print, dump, component validator |
| | `wit-bindgen` | `wit-bindgen --version` | Generate language bindings from `.wit` interface definitions |
| | `wabt` | `wat2wasm`, `wasm2wat`, `wasm-objdump` | WebAssembly Binary Toolkit |
| | `binaryen` | `wasm-opt`, `wasm-dis` | WebAssembly compiler and toolchain optimizer |