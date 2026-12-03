# Wasm Commands

## Install
Use the docker compose 

instead if you want to run commands locally you must install wabt
```bash
sudo apt install wabt
```

## Commands
- wat2wasm add.wat -o add.wasm
- wasm-tools parse add.wat -t
- wasm-tools dump add.wasm
- wasm2wat add.wasm -o add_dump.wat

