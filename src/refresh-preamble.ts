// Em dev, o @vitejs/plugin-react exige o "preamble" do React Refresh (window.$RefreshReg$).
// Ele só é injetado no index.html deste app; quando o cart roda dentro do shell (host sem
// React), instalamos aqui. Componentes (ex. Cart.tsx) só podem ser importados DEPOIS de
// `preambleReady` resolver — ver mount.tsx.
declare global {
  interface Window {
    $RefreshReg$?: unknown;
    $RefreshSig$?: unknown;
  }
}

async function install() {
  if (!import.meta.env.DEV || window.$RefreshReg$) return;
  // URL completa do servidor do cart: mesma instância que os componentes importam
  const url = `${new URL(import.meta.url).origin}/@react-refresh`;
  const { injectIntoGlobalHook } = await import(/* @vite-ignore */ url);
  injectIntoGlobalHook(window);
  window.$RefreshReg$ = () => {};
  window.$RefreshSig$ = () => (type: unknown) => type;
}

export const preambleReady = install();
