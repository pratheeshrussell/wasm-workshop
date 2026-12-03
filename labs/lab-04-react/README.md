# React + TypeScript + Vite + WASM

## Run

```sh
cd labs/lab-04-react
npm install
npm run asbuild   # compile assembly/index.ts -> src/wasm/release.{wasm,js,d.ts}
npm run dev       # dev server on http://localhost:5173
# or a production build (hashed wasm lands in dist/assets/):
npm run build && npm run preview
```

> Running inside the Docker container? Use `npm run dev -- --host` and make sure port `5173` is mapped in `docker-compose.yaml`.

## setup asc

```sh
npm install -D assemblyscript
mkdir -p assembly
```

### assembly/tsconfig.json
```json
{
  "extends": "assemblyscript/std/assembly.json",
  "include": ["./**/*.ts"]
}
```

### asconfig.json
```json
{
  "targets": {
    "release": {
      "outFile": "src/wasm/release.wasm",
      "textFile": "src/wasm/release.wat",
      "optimizeLevel": 3,
      "bindings": "esm",
      "runtime": "incremental"
    }
  }
}
```

### package json
update scripts
```json
"scripts": {
  "asbuild": "asc assembly/index.ts --config asconfig.json --target release",
  "build": "npm run asbuild && tsc -b && vite build",
  ...
}
```

### eslint.config.js
```js
globalIgnores(['dist', 'assembly', 'src/wasm']),
```

## React wasm integration

- store in a global singleton