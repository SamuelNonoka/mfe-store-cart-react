import type { Root } from "react-dom/client";
import type { MountFn } from "@mfe-store/contracts";
import { preambleReady } from "./refresh-preamble";

// react-dom e os componentes só são carregados depois do preamble do React Refresh
export const mount: MountFn = (el, { store }) => {
  let root: Root | undefined;
  let disposed = false;

  preambleReady
    .then(() => Promise.all([import("react-dom/client"), import("./Cart")]))
    .then(([{ createRoot }, { Cart }]) => {
      if (disposed) return;
      root = createRoot(el);
      root.render(<Cart store={store} />);
    })
    .catch((err) => console.error("[cart] falha ao montar", err));

  return () => {
    disposed = true;
    root?.unmount();
  };
};
