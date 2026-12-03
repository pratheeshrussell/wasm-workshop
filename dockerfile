# Multi-tool WebAssembly (Wasm) Lab Environment
FROM ubuntu:24.04

LABEL maintainer="Wasm Workshop"
LABEL description="Complete WebAssembly development environment with Node.js/AssemblyScript, Rust, Go, TinyGo, Wasmtime, wasm-tools, and wazero"

# Avoid prompts during apt installs
ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=Etc/UTC

# 1. Install essential base utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    pkg-config \
    ca-certificates \
    curl \
    git \
    tar \
    xz-utils \
    jq \
    nano \
    wabt \
    binaryen \
    brotli \
    && rm -rf /var/lib/apt/lists/*

# 2. Install Node.js (LTS v22) and AssemblyScript
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g assemblyscript http-server \
    && rm -rf /var/lib/apt/lists/*

# 3. Install Go (v1.27)
ENV GOROOT=/usr/local/go
ENV GOPATH=/go
ENV PATH=/usr/local/go/bin:/go/bin:$PATH

RUN ARCH=$(dpkg --print-architecture) \
    && if [ "$ARCH" = "amd64" ]; then GOARCH="amd64"; \
       elif [ "$ARCH" = "arm64" ]; then GOARCH="arm64"; \
       else echo "Unsupported architecture: $ARCH" && exit 1; fi \
    && curl -fsSL "https://go.dev/dl/go1.27.0.linux-${GOARCH}.tar.gz" | tar -C /usr/local -xz \
    && mkdir -p "$GOPATH/src" "$GOPATH/bin" && chmod -R 777 "$GOPATH"

# 4. Install TinyGo (v0.42.0 - compatible with Go 1.27)
RUN ARCH=$(dpkg --print-architecture) \
    && curl -fsSL "https://github.com/tinygo-org/tinygo/releases/download/v0.42.0/tinygo_0.42.0_${ARCH}.deb" -o /tmp/tinygo.deb \
    && dpkg -i /tmp/tinygo.deb \
    && rm -f /tmp/tinygo.deb

# 5. Install Rust and Wasm targets
ENV RUSTUP_HOME=/usr/local/rustup
ENV CARGO_HOME=/usr/local/cargo
ENV PATH=/usr/local/cargo/bin:$PATH

RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain stable --profile default \
    && chmod -R a+w $RUSTUP_HOME $CARGO_HOME \
    && rustup target add wasm32-unknown-unknown wasm32-wasip1 wasm32-wasip2 \
    && curl -sSf https://rustwasm.github.io/wasm-pack/installer/init.sh | sh

# 6. Install Wasm runtimes and bytecode tools
# wasmtime
RUN curl -fsSL https://wasmtime.dev/install.sh | WASMTIME_HOME=/usr/local/wasmtime bash \
    && ln -sf /usr/local/wasmtime/bin/wasmtime /usr/local/bin/wasmtime

# wasm-tools (with fallback version in case of GitHub rate limiting)
RUN ARCH=$(uname -m) \
    && WASM_TOOLS_VER=$(curl -sL https://api.github.com/repos/bytecodealliance/wasm-tools/releases/latest | jq -r '.tag_name // empty' | tr -d 'v') \
    && WASM_TOOLS_VER=${WASM_TOOLS_VER:-1.258.0} \
    && curl -fsSL "https://github.com/bytecodealliance/wasm-tools/releases/download/v${WASM_TOOLS_VER}/wasm-tools-${WASM_TOOLS_VER}-${ARCH}-linux.tar.gz" \
       | tar -xz -C /usr/local/bin --strip-components=1 --wildcards "*/wasm-tools"

# wit-bindgen
RUN ARCH=$(uname -m) \
    && WIT_VER=$(curl -sL https://api.github.com/repos/bytecodealliance/wit-bindgen/releases/latest | jq -r '.tag_name // empty' | tr -d 'v') \
    && WIT_VER=${WIT_VER:-0.61.1} \
    && curl -fsSL "https://github.com/bytecodealliance/wit-bindgen/releases/download/v${WIT_VER}/wit-bindgen-${WIT_VER}-${ARCH}-linux.tar.gz" \
       | tar -xz -C /usr/local/bin --strip-components=1 --wildcards "*/wit-bindgen"

# wazero (pure Go zero-dependency WebAssembly runtime CLI)
RUN curl -fsSL https://wazero.io/install.sh | BINDIR=/usr/local/bin sh

# 7. Configure global environment PATH for all shell sessions
ENV PATH=/usr/local/cargo/bin:/usr/local/go/bin:/go/bin:/usr/local/wasmtime/bin:/usr/local/bin:$PATH

RUN echo 'export PATH="/usr/local/cargo/bin:/usr/local/go/bin:/go/bin:/usr/local/wasmtime/bin:/usr/local/bin:$PATH"' >> /etc/profile.d/wasm_env.sh \
    && echo 'export GOROOT=/usr/local/go' >> /etc/profile.d/wasm_env.sh \
    && echo 'export GOPATH=/go' >> /etc/profile.d/wasm_env.sh \
    && echo 'source /etc/profile.d/wasm_env.sh' >> /root/.bashrc

# 8. Setup workspace
WORKDIR /workspace

# Keep container running indefinitely until manually stopped
CMD ["sleep", "infinity"]
