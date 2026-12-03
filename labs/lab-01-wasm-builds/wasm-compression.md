# Further compression
## Use WASM Opt to shrink the binary
```sh
wasm-opt --all-features -Oz math.wasm -o math.wasm
```

## Use gzip or Brotli for HTTP transport encoding

```sh
# gzip
gzip -kf -9 math.wasm

# or brotli
brotli -f -q 11 math.wasm
```

### Set content header
The server must set the proper `Content-Encoding` for gzip(`gzip`) or brotli(`br`)
```
Content-Type: application/wasm
Content-Encoding: br
Vary: Accept-Encoding
```