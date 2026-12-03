# Wasm Commands

## Install
Use the docker compose 

instead if you want to run commands locally you must install wabt
```bash
sudo apt install wabt
```

## Commands
### Build & Inspect Wasm
```bash
wat2wasm add.wat -o add.wasm
wasm-tools dump add.wasm
wasm2wat add.wasm -o add_dump.wat
```

### Run JS Host Wrapper
```bash
# serve for browser (from lab-00-wasm-intro/)
http-server -p 8080
# or: python3 -m http.server 8080
```

