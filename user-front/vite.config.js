import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/api": "http://localhost:3001"
    }
  },
  preview: {
    proxy: {
      "/api": "http://localhost:3001"
    }
  },
  plugins: [
    {
      name: "bazaaro-storefront",
      transformIndexHtml(html, context) {
        if (!/[\\/]screens[\\/]/.test(context.filename)) {
          return html;
        }

        return {
          html,
          tags: [
            {
              tag: "script",
              attrs: { type: "module", src: "/src/storefront.js" },
              injectTo: "body"
            }
          ]
        };
      }
    }
  ],
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "screens/home-storefront/HomeStorefront.html",
        "screens/search-listing/SearchListing.html",
        "screens/product-detail/ProductDetail.html",
        "screens/cart-checkout/CartCheckout.html",
        "screens/auth-login/SignIn.html",
        "screens/account-orders/AccountOrders.html",
        "screens/support-policies/SupportPolicies.html"
      ]
    }
  }
});
