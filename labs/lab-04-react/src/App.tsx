import { useEffect, useState } from 'react';
import { useWasm } from './hooks/useWasm';
import './App.css';

export default function App() {
  const { wasm, loading, error } = useWasm();
  const [a, setA] = useState(10);
  const [b, setB] = useState(25);
  const result = wasm ? wasm.add(a, b) : 0;

  useEffect(() => {
    console.log(wasm);
  }, [wasm]);

  return (
    <main className="page">
      <section className="card">
        <span className="badge">React + AssemblyScript</span>
        <h1 className="title">React + WebAssembly</h1>
        <p className="subtitle">
          Typed Wasm exports loaded via <code>useWasm()</code> and compiled with{' '}
          <code>asc</code>.
        </p>

        {loading && <div className="status-box">Loading WebAssembly module...</div>}

        {error && (
          <div className="status-box error" role="alert">
            Failed to load Wasm: {error.message}
          </div>
        )}

        {wasm && (
          <>
            <div className="calc-row">
              <div className="field">
                <label htmlFor="num-a">Input A</label>
                <input
                  id="num-a"
                  type="number"
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                />
              </div>

              <span className="operator">+</span>

              <div className="field">
                <label htmlFor="num-b">Input B</label>
                <input
                  id="num-b"
                  type="number"
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="result-box">
              <div className="result-label">
                <code>wasm.add({a}, {b})</code>
              </div>
              <div className="result-value">{result}</div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
