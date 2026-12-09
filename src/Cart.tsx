import { CART_EVENTS, type ICartStore } from "@mfe-store/contracts";
import { useCart } from "./useCart";
import "./cart.css";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const focusRing =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Cart({ store }: { store: ICartStore }) {
  const { items } = useCart(store);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const isEmpty = items.length === 0;

  const requestCheckout = () =>
    window.dispatchEvent(
      new CustomEvent(CART_EVENTS.checkoutRequested, { detail: { items, total } }),
    );

  return (
    <aside
      aria-label="Carrinho de compras"
      className="box-border flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 font-sans text-[15px]/normal text-ink"
    >
      <h2 className="m-0 font-display text-[22px] font-bold">Carrinho</h2>

      {isEmpty ? (
        <p className="m-0 text-muted">
          Seu carrinho está vazio. Adicione um produto para começar.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {items.map((i) => (
            <li
              key={i.id}
              className="flex flex-col gap-2 border-b border-line-soft pb-3"
            >
              <div className="flex justify-between gap-2">
                <span className="font-medium">{i.name}</span>
                <span className="font-semibold">{brl.format(i.price * i.qty)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center rounded-[10px] border border-control">
                  <span
                    className="min-w-11 text-center font-semibold"
                    aria-label={`Quantidade: ${i.qty}`}
                  >
                    {i.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => store.add({ id: i.id, name: i.name, price: i.price })}
                    aria-label={`Aumentar quantidade de ${i.name}`}
                    className={`h-10 w-11 cursor-pointer rounded-[10px] border-0 bg-transparent text-lg text-ink hover:bg-page ${focusRing}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => store.remove(i.id)}
                  className={`min-h-10 cursor-pointer border-0 bg-transparent text-sm text-danger underline ${focusRing}`}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
        <dt className="text-muted">Itens</dt>
        <dd className="m-0 text-right">{count}</dd>
        <dt className="pt-1.5 text-base font-semibold">Total</dt>
        <dd className="m-0 pt-1.5 text-right text-lg font-bold">{brl.format(total)}</dd>
      </dl>

      <button
        type="button"
        onClick={requestCheckout}
        disabled={isEmpty}
        className={`min-h-12 cursor-pointer rounded-xl border-0 bg-ink text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 ${focusRing}`}
      >
        Finalizar Compra
      </button>
    </aside>
  );
}
