
const importObject = {
    env: {
        logResult: (val) => console.log("Called from Wasm:", val)
    }
};

const { instance } = await WebAssembly.instantiateStreaming(
    fetch(new URL("./wasm/add.wasm", import.meta.url)),
    importObject
);

export const { add, addAndLog } = instance.exports;