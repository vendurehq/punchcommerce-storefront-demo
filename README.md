<p align="center">
  <a href="https://vendure.io">
    <img alt="Vendure logo" height="60" width="auto" src="https://a.storyblok.com/f/328257/699x480/8dbb4c7a3c/logo-icon.png/m/0x80">
  </a>
</p>
<h1 align="center">
  PunchCommerce Storefront Demo
</h1>
<h3 align="center">
  A reference implementation for the <a href="https://github.com/vendurehq/community-plugins/tree/main/packages/punchout-gateway-plugin">Vendure PunchOut Gateway Plugin</a>
</h3>
<p align="center">
  Based on the <a href="https://github.com/vendurehq/nextjs-starter-vendure">Vendure Next.js Storefront Starter</a>. Shows how to integrate PunchCommerce PunchOut sessions into an existing Vendure storefront.
</p>

## What This Demonstrates

This storefront extends the standard Vendure Next.js Starter with PunchOut support:

1. **PunchOut landing page** (`/punchout`) — handles the redirect from PunchCommerce, authenticates the buyer, and creates an empty cart for the session
2. **Session-scoped cart** — all order operations pass `activeOrderInput: { punchout: { sID } }` so the cart is scoped to the PunchOut session
3. **Transfer cart** — replaces the normal checkout with a "Transfer to Procurement System" button that sends the cart back to PunchCommerce
4. **Transfer confirmation** (`/punchout/transferred`) — shown after a successful transfer
5. **PunchOut cart review** (`/punchout/cart`) — dedicated cart view for PunchOut sessions

## Limitation: No Parallel Sessions

This demo stores the PunchOut `sID` in a **cookie** (`punchout-sid`), which means only one PunchOut session can be active at a time per browser. Starting a new session overwrites the cookie and the previous session's cart becomes inaccessible from the UI.

To support truly parallel sessions (multiple PunchOut tabs open simultaneously), the `sID` should be stored in `sessionStorage` (which is tab-scoped) and passed to server actions explicitly. See the [plugin README](https://github.com/vendurehq/community-plugins/tree/main/packages/punchout-gateway-plugin#parallel-sessions) for details.

## PunchOut-Specific Files

New files added for PunchOut:

| File | Purpose |
| --- | --- |
| `src/app/punchout/route.ts` | Landing page route handler — authenticates with Vendure, sets cookies, redirects |
| `src/app/punchout/cart/page.tsx` | PunchOut cart review page |
| `src/app/punchout/cart/actions.ts` | Server action for cart transfer |
| `src/app/punchout/cart/transfer-cart-button.tsx` | Client component for the transfer button |
| `src/app/punchout/transferred/page.tsx` | Confirmation page after transfer |
| `src/lib/punchout.ts` | PunchOut helpers — auth, sID cookie management, `getActiveOrderInput()` |

Modified files from the starter:

| File | Change |
| --- | --- |
| `src/lib/vendure/queries.ts` | Added `$activeOrderInput` to `GetActiveOrderQuery` |
| `src/lib/vendure/mutations.ts` | Added `$activeOrderInput` to `AddToCart`, `RemoveFromCart`, `AdjustCartItem` |
| `src/app/product/[slug]/actions.ts` | Passes `activeOrderInput` when adding to cart |
| `src/app/cart/actions.ts` | Passes `activeOrderInput` when removing/adjusting items |
| `src/app/cart/cart.tsx` | Passes `activeOrderInput` to cart query, detects PunchOut mode |
| `src/app/cart/order-summary.tsx` | Shows "Transfer" button instead of "Checkout" in PunchOut mode |
| `src/components/layout/navbar/navbar-cart.tsx` | Passes `activeOrderInput` to cart count query |

## Getting Started

### Prerequisites

- A running Vendure server with the [PunchOut Gateway Plugin](https://github.com/vendurehq/community-plugins/tree/main/packages/punchout-gateway-plugin) installed
- A PunchCommerce account with a configured customer

### Setup

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Set `VENDURE_SHOP_API_URL` to your Vendure shop API endpoint (e.g. `http://localhost:3000/shop-api`).

4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3001](http://localhost:3001).

### Testing the PunchOut Flow

1. Configure PunchCommerce to redirect to `http://localhost:3001/punchout`
2. Initiate a PunchOut session from PunchCommerce (or navigate directly to `/punchout?sID=test-session&uID=your-customer-uid`)
3. Browse products and add items to the cart
4. Go to the cart and click "Transfer to Procurement System"

## Learn More

- [PunchOut Gateway Plugin documentation](https://github.com/vendurehq/community-plugins/tree/main/packages/punchout-gateway-plugin)
- [Vendure documentation](https://docs.vendure.io)
- [PunchCommerce](https://www.punchcommerce.de)
