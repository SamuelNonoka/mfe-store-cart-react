import type { ICartStore } from "@mfe-store/contracts";
import { useCart } from "./useCart";

export function Cart({ store }: { store: ICartStore }) {
  const { items } = useCart(store);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <section>
      <h2>Carrinho (React)</h2>
      {items.length === 0 && <p>Vazio</p>}
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            {i.name} × {i.qty}{" "}
            <button onClick={() => store.remove(i.id)}>remover</button>
          </li>
        ))}
      </ul>
      <strong>Total: R$ {total.toFixed(2)}</strong>{" "}
      <button onClick={() => store.clear()} disabled={!items.length}>
        Limpar
      </button>
    </section>
  );
}
