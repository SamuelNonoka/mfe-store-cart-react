# mfe-store-cart-react

Microfrontend responsável pelo **carrinho de compras** da loja **mfe-store**. Feito com React 19, Vite e Tailwind CSS v4, ele é carregado pelo shell ([mfe-store-shell](https://github.com/SamuelNonoka/mfe-store-shell)) via **Module Federation**.

- **Produção:** https://mfe-store-cart-react.vercel.app (remote entry: `https://mfe-store-cart-react.vercel.app/remoteEntry.js`)
- **Shell (host):** [SamuelNonoka/mfe-store-shell](https://github.com/SamuelNonoka/mfe-store-shell)
- **Contratos compartilhados:** [SamuelNonoka/mfe-store-contracts](https://github.com/SamuelNonoka/mfe-store-contracts)

## Parte do mfe-store

O mfe-store é dividido em microfrontends independentes, cada um com seu próprio repositório e deploy:

| Repositório                | Papel                                          | Porta local |
| -------------------------- | ---------------------------------------------- | ----------- |
| `mfe-store-shell`          | Host: layout, rotas e carregamento dos remotes | 3000        |
| `mfe-store-catolog-vue`    | Catálogo de produtos (Vue)                     | 3001        |
| **`mfe-store-cart-react`** | **Carrinho de compras (React), este repo**     | **3002**    |
| `mfe-store-checkout-react` | Checkout (React)                               | 3003        |
| `mfe-store-contracts`      | Tipos, store do carrinho e eventos compartilhados | n/a      |

## Funcionalidades

- Lista os itens do carrinho com nome, quantidade e subtotal.
- Aumenta a quantidade de um item e remove itens.
- Mostra a quantidade total de itens e o valor total em reais (BRL).
- Botão **Finalizar Compra**, que inicia o checkout (desabilitado com o carrinho vazio).

## Como funciona

```text
┌──────────── mfe-store-shell (host) ─────────────┐
│ createCartStore() ──► store compartilhado       │
│        │                                        │
│        ▼                                        │
│ import("mfe_store_cart_react/mount")            │
│        │   (baixa remoteEntry.js deste app)     │
│        ▼                                        │
│ mount(el, { store }) ──► <Cart /> renderizado   │
│                                                 │
│ ◄── evento "cart:checkout-requested:v1" ────────│
│     (shell navega para /checkout)               │
└─────────────────────────────────────────────────┘
```

1. **Module Federation.** O [vite.config.ts](vite.config.ts) publica o remote `mfe_store_cart_react`, que gera `remoteEntry.js` e `mf-manifest.json` e expõe o módulo `./mount`. `react` e `react-dom` são compartilhados como `singleton`.
2. **Contrato de montagem.** [src/mount.tsx](src/mount.tsx) implementa o `MountFn` de `@mfe-store/contracts`. O shell chama `mount(el, { store })`, o carrinho é renderizado em `el` e a função devolvida desmonta o React. `react-dom` e o componente são importados sob demanda.
3. **Estado compartilhado.** O shell cria um único `ICartStore` (`createCartStore`) e o entrega a cada microfrontend. O catálogo adiciona produtos e o carrinho reage na hora, porque [src/useCart.ts](src/useCart.ts) assina o store com `useSyncExternalStore`. As ações do carrinho (`store.add`, `store.remove`) alteram esse mesmo store.
4. **Comunicação por eventos.** Ao clicar em **Finalizar Compra**, [src/Cart.tsx](src/Cart.tsx) dispara no `window` o evento `CART_EVENTS.checkoutRequested` (`cart:checkout-requested:v1`) com `{ items, total }`. O shell ouve esse evento e abre o checkout. Os eventos são versionados (`:v1`) para permitir evolução sem quebrar consumidores.
5. **Isolamento de estilos.** O Tailwind é carregado sem o preflight ([src/cart.css](src/cart.css)), para não alterar os estilos globais do host.
6. **Assets com URL absoluta.** A variável `PUBLIC_URL` vira o `base` do Vite, então os chunks e assets do remote são buscados na origem certa, mesmo quando o carrinho roda dentro do shell em outro domínio.
7. **Hot reload dentro do shell.** Em desenvolvimento, [src/refresh-preamble.ts](src/refresh-preamble.ts) instala o preamble do React Refresh quando o host não é React, permitindo HMR do carrinho dentro do shell.

## Pré-requisitos

- Node.js 22+ e npm
- Git (a dependência `@mfe-store/contracts` é instalada direto do GitHub)
- Docker (opcional)

## Instalação

```bash
git clone git@github.com:SamuelNonoka/mfe-store-cart-react.git
cd mfe-store-cart-react
cp .env.example .env   # ajuste PUBLIC_URL se necessário
npm install
```

`PUBLIC_URL` é a URL pública do remote, vista pelo navegador. Em desenvolvimento local use `http://localhost:3002` (também é o padrão quando a variável não está definida).

## Uso

### Standalone (sem o shell)

```bash
npm run dev
```

Abra http://localhost:3002. O [src/main.tsx](src/main.tsx) cria um store com itens de exemplo para desenvolver o carrinho isoladamente.

### Integrado ao shell

1. Rode este projeto com `npm run dev` (porta 3002).
2. No `mfe-store-shell`, defina `MFE_STORE_CART_REACT_URL=http://localhost:3002` e rode o shell (porta 3000), junto com os outros remotes.
3. Acesse http://localhost:3000.

Ou suba tudo de uma vez com Docker, a partir do repositório do shell (com os repositórios lado a lado na mesma pasta):

```bash
cd ../mfe-store-shell
docker compose up --build   # http://localhost:3000
```

### Docker (só o carrinho)

```bash
docker build --build-arg PUBLIC_URL=http://localhost:3002 -t mfe-store-cart-react .
docker run --rm -p 3002:80 mfe-store-cart-react
```

A imagem faz o build com Node e serve o `dist` com nginx ([nginx.conf](nginx.conf)), com CORS liberado para o shell e sem cache em `remoteEntry.js` e `mf-manifest.json`, para sempre servir a versão mais recente.

## Scripts

| Comando           | Descrição                                               |
| ----------------- | ------------------------------------------------------- |
| `npm run dev`     | Servidor de desenvolvimento em http://localhost:3002    |
| `npm run build`   | Checagem de tipos (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve o build localmente na porta 3002                  |
| `npm run lint`    | Executa o ESLint                                        |

## Deploy (Vercel)

O app está publicado em https://mfe-store-cart-react.vercel.app.

1. Defina a variável de ambiente `PUBLIC_URL=https://mfe-store-cart-react.vercel.app` no projeto da Vercel.
2. No shell, aponte `MFE_STORE_CART_REACT_URL` para `https://mfe-store-cart-react.vercel.app`.

## Estrutura

```text
src/
├── Cart.tsx              # componente do carrinho (UI + evento de checkout)
├── cart.css              # Tailwind sem preflight + tokens de tema
├── main.tsx              # entrada standalone com dados de exemplo
├── mount.tsx             # módulo exposto via Module Federation (./mount)
├── refresh-preamble.ts   # React Refresh quando roda dentro do shell (dev)
└── useCart.ts            # hook que assina o ICartStore
```
