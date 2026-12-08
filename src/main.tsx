import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Cart } from "./Cart.tsx";
import { createCartStore } from "@mfe-store/contracts";

const store = createCartStore({
  items: [
    { id: "teclado", name: "Teclado mecânico", price: 399.9, qty: 1 },
    { id: "mouse", name: "Mouse sem fio", price: 149.9, qty: 2 },
  ],
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="box-border min-h-screen bg-page p-6">
      <div className="mx-auto max-w-sm">
        <Cart store={store} />
      </div>
    </div>
  </StrictMode>,
);
