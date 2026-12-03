import { useEffect, useState } from 'react';

// Automatically inferred from src/wasm/release.d.ts — updates whenever you run `npm run asbuild`!
export type WasmModule = typeof import('../wasm/release');

type UseWasmResult = {
    wasm: WasmModule | null;
    loading: boolean;
    error: Error | null;
};

// Module-level singleton cache:
// Ensures React 19 <StrictMode> double-effects and multiple components
// share ONE download & ONE WebAssembly.instantiate() call.
let wasmPromise: Promise<WasmModule> | null = null;

function loadWasm(): Promise<WasmModule> {
    if (!wasmPromise) {
        wasmPromise = import('../wasm/release').catch((err) => {
            wasmPromise = null; // allow retry if fetch/compile failed
            throw err;
        });
    }
    return wasmPromise;
}

export function useWasm(): UseWasmResult {
    const [wasm, setWasm] = useState<WasmModule | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false; // prevents setState on an unmounted component

        loadWasm()
            .then((mod) => {
                if (!cancelled) {
                    setWasm(mod);
                    setLoading(false);
                }
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err : new Error(String(err)));
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return { wasm, loading, error };
}