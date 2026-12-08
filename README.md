# mfe-store-cart-react

Microfrontend do carrinho (React + Vite + Tailwind CSS v4), consumido pelo `mfe-store-shell` via Module Federation.

- Expõe `./mount` (`src/mount.tsx`): `mount(el, { store })` monta o carrinho e retorna a função de desmontagem.
- O estado vem do `ICartStore` de `@mfe-store/contracts`.
- O Tailwind é carregado sem preflight (`src/cart.css`) para não alterar os estilos do host.

## Scripts

```bash
npm install
npm run dev      # http://localhost:3002 (standalone, com dados de exemplo)
npm run build
npm run lint
```

`PUBLIC_URL` (ver `.env.example`) define a URL pública dos assets do remote.
