import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Cart } from "./Cart.tsx";
import { createCartStore } from "@mfe-store/contracts";

const store = createCartStore({
  items: [{ id: "demo", name: "Produto de teste", price: 10, qty: 1 }],
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Cart store={store} />
  </StrictMode>,
);
