import { createClient } from "@supabase/supabase-js";

const previewProducts = [
  {
    id: "70000000-0000-4000-8000-000000000001",
    slug: "sony-wh-1000xm5",
    name: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    description: "Industry-leading noise cancellation, clear calls, and all-day comfort.",
    category: "Electronics & Audio",
    price_cents: 29800,
    compare_at_cents: 39999,
    currency: "USD",
    image_url: "/images/products/sony-wh-1000xm5.jpg",
    stock: 30,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000002",
    slug: "breville-espresso",
    name: "Breville Compact Stainless Espresso Machine",
    description: "A compact espresso machine for rich, cafe-style coffee at home.",
    category: "Home & Kitchen",
    price_cents: 44900,
    compare_at_cents: 54900,
    currency: "USD",
    image_url: "/images/products/breville-espresso.jpg",
    stock: 18,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000003",
    slug: "ninja-air-fryer",
    name: "Ninja Crisp Digital 6-Quart Air Fryer, Charcoal",
    description: "A six-quart digital air fryer for quick, crisp everyday meals.",
    category: "Home & Kitchen",
    price_cents: 8999,
    compare_at_cents: 12999,
    currency: "USD",
    image_url: "/images/products/ninja-air-fryer.jpg",
    stock: 25,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000004",
    slug: "acer-swift-14",
    name: 'Acer Swift 14" Aluminum Ultrabook, 16GB RAM, 512GB SSD',
    description: "Lightweight 14-inch laptop with 16GB memory and a 512GB SSD.",
    category: "Computers & Laptops",
    price_cents: 69900,
    compare_at_cents: 89900,
    currency: "USD",
    image_url: "/images/products/acer-swift-14.jpg",
    stock: 12,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000005",
    slug: "soundcore-liberty-4",
    name: "Soundcore Liberty 4 True Wireless Earbuds, Pearl White",
    description: "True wireless earbuds with adaptive noise cancellation and a charging case.",
    category: "Electronics & Audio",
    price_cents: 11900,
    compare_at_cents: 14999,
    currency: "USD",
    image_url: "/images/products/soundcore-liberty-4.jpg",
    stock: 40,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000006",
    slug: "garmin-venu-3",
    name: "Garmin Venu 3 Titanium GPS Fitness Smartwatch",
    description: "GPS fitness smartwatch with health insights and an AMOLED display.",
    category: "Wearables & Fitness",
    price_cents: 34900,
    compare_at_cents: 40999,
    currency: "USD",
    image_url: "/images/products/garmin-venu-3.jpg",
    stock: 16,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000007",
    slug: "bellroy-transit-backpack",
    name: "Bellroy Transit Commuter Laptop Backpack, 24L Navy",
    description: "A streamlined 24-liter commuter backpack with a padded laptop sleeve.",
    category: "Travel & Carry",
    price_cents: 14500,
    compare_at_cents: null,
    currency: "USD",
    image_url: "/images/products/bellroy-transit-backpack.jpg",
    stock: 22,
    active: true
  },
  {
    id: "70000000-0000-4000-8000-000000000008",
    slug: "brooks-velocity-shoes",
    name: "Brooks Velocity Cushion Running Shoes, Cobalt/White",
    description: "Cushioned daily running shoes with a breathable upper and grippy outsole.",
    category: "Fashion & Footwear",
    price_cents: 11400,
    compare_at_cents: 12995,
    currency: "USD",
    image_url: "/images/products/brooks-velocity-shoes.jpg",
    stock: 20,
    active: true
  }
];

const settings = {
  currency: (import.meta.env.VITE_PAYMENT_CURRENCY || "USD").toUpperCase(),
  freeShippingCents: Number(import.meta.env.VITE_FREE_SHIPPING_THRESHOLD_CENTS || 3500),
  shippingFeeCents: Number(import.meta.env.VITE_SHIPPING_FEE_CENTS || 599),
  taxRateBps: Number(import.meta.env.VITE_TAX_RATE_BPS || 0)
};
const authClient =
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
    ? createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      )
    : null;
const state = {
  products: previewProducts,
  session: null,
  catalogOnline: false,
  cartItems: [],
  cartTemplate: null,
  shippingAddress: null,
  accountNameElement: null,
  notice: null,
  authRouting: false
};
const cartStorageKey = "bazaaro-cart";
const addressStorageKey = "bazaaro-shipping-address";
const productMatchers = [
  ["sony-wh-1000xm5", /\bsony\b/i],
  ["breville-espresso", /\bbreville\b/i],
  ["ninja-air-fryer", /\bninja\b/i],
  ["acer-swift-14", /\bacer\b/i],
  ["soundcore-liberty-4", /\bsoundcore\b/i],
  ["garmin-venu-3", /\bgarmin\b/i],
  ["bellroy-transit-backpack", /\bbellroy\b/i],
  ["brooks-velocity-shoes", /\bbrooks\b/i]
];

function formatMoney(cents, currency = settings.currency) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency
  }).format(cents / 100);
}

function showNotice(message, { persistent = false, kind = "info" } = {}) {
  let notice = document.querySelector("#bazaaro-notice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "bazaaro-notice";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    notice.style.cssText =
      "position:fixed;z-index:10000;right:20px;bottom:20px;max-width:min(420px,calc(100vw - 40px));padding:14px 18px;border-radius:12px;background:#1f2937;color:#fff;font:500 14px/1.5 system-ui,sans-serif;box-shadow:0 12px 30px #0003";
    document.body.append(notice);
  }
  notice.textContent = message;
  notice.style.background = kind === "error" ? "#991b1b" : "#1f2937";
  notice.hidden = false;
  window.clearTimeout(state.notice);
  if (!persistent) {
    state.notice = window.setTimeout(() => {
      notice.hidden = true;
    }, 6000);
  }
}

function readGuestCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    if (!Array.isArray(stored)) {
      return [];
    }
    return stored
      .filter(
        (item) =>
          typeof item.slug === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          item.quantity <= 99
      )
      .map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
        product: state.products.find((product) => product.slug === item.slug)
      }))
      .filter((item) => item.product);
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  const contents = items.map(({ product, slug, quantity }) => ({
    slug: product?.slug ?? slug,
    quantity
  }));
  localStorage.setItem(cartStorageKey, JSON.stringify(contents));
  state.cartItems = readGuestCart();
  renderCart();
}

async function accessToken() {
  if (!authClient) {
    return null;
  }
  const { data, error } = await authClient.auth.getSession();
  if (error) {
    throw new Error(error.message);
  }
  state.session = data.session;
  return data.session?.access_token ?? null;
}

async function api(path, options = {}) {
  const token = state.session?.access_token ?? (await accessToken());
  const headers = new Headers(options.headers ?? {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    body:
      options.body && typeof options.body !== "string"
        ? JSON.stringify(options.body)
        : options.body
  });
  if (response.status === 204) {
    return null;
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status}).`);
  }
  return payload;
}

function matchProduct(element) {
  const text = `${element.textContent} ${element.querySelector("img")?.alt ?? ""}`;
  const match = productMatchers.find(([, pattern]) => pattern.test(text));
  return match
    ? state.products.find((product) => product.slug === match[0])
    : null;
}

function setProductLink(element, product) {
  for (const link of element.querySelectorAll('a[href*="product-detail"]')) {
    link.href = `/screens/product-detail/ProductDetail.html?product=${encodeURIComponent(product.slug)}`;
  }
}

function setProductCardPrice(card, product) {
  const prices = [...card.querySelectorAll("span")].filter((span) =>
    /^\$\s*[\d,]+(?:\.\d{2})?$/.test(span.textContent.trim())
  );
  if (prices[0]) {
    prices[0].textContent = formatMoney(product.price_cents, product.currency);
  }
  if (prices[1] && product.compare_at_cents) {
    prices[1].textContent = formatMoney(
      product.compare_at_cents,
      product.currency
    );
  } else if (prices[1]) {
    prices[1].hidden = true;
  }
}

function decorateCatalogCards() {
  if (!location.pathname.includes("home-storefront") &&
      !location.pathname.includes("search-listing")) {
    return;
  }
  for (const card of document.querySelectorAll("main article")) {
    const product = matchProduct(card);
    if (!product) {
      continue;
    }
    card.dataset.productSlug = product.slug;
    setProductLink(card, product);
    setProductCardPrice(card, product);
    for (const image of card.querySelectorAll("img")) {
      image.src = product.image_url;
      image.alt = product.name;
    }
    const addButton = [...card.querySelectorAll("button")].find((button) =>
      button.textContent.toLowerCase().includes("add to cart")
    );
    if (addButton) {
      addButton.dataset.cartAction = "add";
      addButton.dataset.productSlug = product.slug;
      if (product.stock < 1) {
        addButton.disabled = true;
        addButton.setAttribute("aria-label", `${product.name} is out of stock`);
      }
    }
  }
}

function updateCartBadge(items = state.cartItems) {
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const cartLink = document.querySelector('header a[href*="cart-checkout"]');
  const badge = cartLink?.querySelector('[role="status"]');
  if (badge) {
    badge.textContent = String(count);
  }
}

function cartTotals(items) {
  const subtotalCents = items.reduce(
    (total, item) => total + item.product.price_cents * item.quantity,
    0
  );
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= settings.freeShippingCents
      ? 0
      : settings.shippingFeeCents;
  const taxCents = Math.round((subtotalCents * settings.taxRateBps) / 10000);
  return {
    subtotalCents,
    shippingCents,
    taxCents,
    amountCents: subtotalCents + shippingCents + taxCents
  };
}

function updateSummaryRow(aside, label, value) {
  const labelElement = [...aside.querySelectorAll("span")].find(
    (span) => span.textContent.trim() === label
  );
  const valueElement = labelElement?.parentElement?.lastElementChild;
  if (valueElement && valueElement !== labelElement) {
    valueElement.textContent = value;
  }
}

function addAddressField(form, name, labelText, autocomplete, options = {}) {
  const label = document.createElement("label");
  label.className = "flex flex-col gap-1.5 text-sm";
  label.textContent = labelText;
  const input = document.createElement("input");
  input.name = name;
  input.type = options.type ?? "text";
  input.autocomplete = autocomplete;
  input.required = options.required !== false;
  input.maxLength = options.maxLength ?? 160;
  input.className =
    "w-full rounded-md border border-light-outline-variant bg-white px-3 py-2 text-light-on-surface";
  if (options.pattern) {
    input.pattern = options.pattern;
  }
  label.append(input);
  form.append(label);
}

function initializeAddressForm() {
  if (!location.pathname.includes("cart-checkout")) {
    return;
  }
  const section = [...document.querySelectorAll("main section")].find((item) =>
    [...item.querySelectorAll("h2,h3")].some((heading) =>
      heading.textContent.toLowerCase().includes("shipping address")
    )
  );
  if (!section) {
    return;
  }
  section.replaceChildren();
  const heading = document.createElement("h2");
  heading.className = "font-headline text-headline-sm text-light-on-surface";
  heading.textContent = "Shipping Address";
  const description = document.createElement("p");
  description.className = "text-sm text-light-on-surface-variant";
  description.textContent =
    "Enter the address where you want this order delivered.";

  const form = document.createElement("form");
  form.dataset.shippingAddress = "true";
  form.className = "grid grid-cols-1 md:grid-cols-2 gap-3 mt-4";
  addAddressField(form, "recipient", "Full name", "name", { maxLength: 100 });
  addAddressField(form, "phone", "Phone number", "tel", {
    type: "tel",
    maxLength: 24
  });
  addAddressField(form, "address_line1", "Street address", "address-line1");
  addAddressField(form, "address_line2", "Apartment, suite (optional)", "address-line2", {
    required: false
  });
  addAddressField(form, "city", "City", "address-level2", { maxLength: 100 });
  addAddressField(form, "region", "State / region", "address-level1", { maxLength: 100 });
  addAddressField(form, "postal_code", "ZIP / postal code", "postal-code", {
    maxLength: 20
  });
  addAddressField(form, "country_code", "Country code (2 letters)", "country", {
    pattern: "[A-Za-z]{2}",
    maxLength: 2
  });
  const saveButton = document.createElement("button");
  saveButton.type = "submit";
  saveButton.className =
    "md:col-span-2 rounded-full bg-light-secondary-container px-4 py-2 font-semibold text-light-on-secondary-container";
  saveButton.textContent = "Save shipping address";
  const clearButton = document.createElement("button");
  clearButton.type = "button";
  clearButton.dataset.clearAddress = "true";
  clearButton.className =
    "md:col-span-2 rounded-full border border-light-outline-variant px-4 py-2";
  clearButton.textContent = "Clear address form";
  const status = document.createElement("p");
  status.dataset.addressStatus = "true";
  status.className = "md:col-span-2 text-sm text-light-on-surface-variant";
  status.setAttribute("aria-live", "polite");
  form.append(saveButton, clearButton, status);
  section.append(heading, description, form);

  const paymentSection = [...document.querySelectorAll("main section")].find(
    (item) =>
      [...item.querySelectorAll("h2,h3")].some((title) =>
        title.textContent.toLowerCase().includes("payment method")
      )
  );
  if (paymentSection) {
    paymentSection.replaceChildren();
    const paymentHeading = document.createElement("h2");
    paymentHeading.className = "font-headline text-headline-sm text-light-on-surface";
    paymentHeading.textContent = "Payment Method";
    const paymentDescription = document.createElement("p");
    paymentDescription.className = "mt-2 text-sm text-light-on-surface-variant";
    paymentDescription.textContent =
      "Choose a supported payment method securely in Razorpay Checkout.";
    paymentSection.append(paymentHeading, paymentDescription);
  }
}

function fillAddressForm(address) {
  const form = document.querySelector("form[data-shipping-address]");
  if (!form || !address) {
    return;
  }
  for (const [name, value] of Object.entries(address)) {
    const input = form.elements.namedItem(name);
    if (input && typeof value === "string") {
      input.value = value;
    }
  }
}

async function loadAddress() {
  const form = document.querySelector("form[data-shipping-address]");
  if (!form) {
    return;
  }
  let localAddress = null;
  try {
    localAddress = JSON.parse(localStorage.getItem(addressStorageKey) || "null");
  } catch {
    localAddress = null;
  }
  if (!state.session) {
    fillAddressForm(localAddress);
    state.shippingAddress = localAddress;
    return;
  }

  if (localAddress) {
    const { address } = await api("/addresses", {
      method: "POST",
      body: localAddress
    });
    state.shippingAddress = address;
    localStorage.removeItem(addressStorageKey);
    fillAddressForm(address);
    return;
  }
  const { addresses } = await api("/addresses");
  state.shippingAddress = addresses[0] ?? null;
  fillAddressForm(state.shippingAddress);
}

async function saveAddress(form) {
  if (!form.reportValidity()) {
    return;
  }
  const address = Object.fromEntries(new FormData(form).entries());
  address.country_code = String(address.country_code).toUpperCase();
  const status = form.querySelector("[data-address-status]");
  if (state.session) {
    const { address: savedAddress } = await api("/addresses", {
      method: "POST",
      body: address
    });
    state.shippingAddress = savedAddress;
    status.textContent = "Shipping address saved to your account.";
    showNotice("Shipping address saved.");
  } else {
    state.shippingAddress = address;
    localStorage.setItem(addressStorageKey, JSON.stringify(address));
    status.textContent = "Saved on this device. Sign in to continue to payment.";
  }
}

function updateCartCard(card, item) {
  const product = item.product;
  card.dataset.productSlug = product.slug;
  card.dataset.productId = product.id ?? "";
  const titleLink = card.querySelector('a[href*="product-detail"]');
  if (titleLink) {
    titleLink.href = `/screens/product-detail/ProductDetail.html?product=${encodeURIComponent(product.slug)}`;
    titleLink.textContent = product.name;
  }
  const image = card.querySelector("img");
  if (image) {
    image.src = product.image_url;
    image.alt = product.name;
  }
  const prices = [...card.querySelectorAll("span")].filter((span) =>
    /^\$\s*[\d,]+(?:\.\d{2})?$/.test(span.textContent.trim())
  );
  if (prices[0]) {
    prices[0].textContent = formatMoney(product.price_cents, product.currency);
  }
  const details = card.querySelector("p");
  if (details) {
    details.textContent = `Sold by Bazaaro · ${product.stock} in stock`;
  }
  const quantityControl = [...card.querySelectorAll("div.inline-flex")].find(
    (element) => element.querySelectorAll("button").length >= 2
  );
  if (quantityControl) {
    const buttons = quantityControl.querySelectorAll("button");
    if (buttons[0]) {
      buttons[0].dataset.cartAction = "decrease";
      buttons[0].dataset.productSlug = product.slug;
      buttons[0].setAttribute("aria-label", `Decrease ${product.name} quantity`);
    }
    const value = [...quantityControl.children].find(
      (child) => child.tagName === "SPAN"
    );
    if (value) {
      value.textContent = String(item.quantity);
    }
    if (buttons[1]) {
      buttons[1].dataset.cartAction = "increase";
      buttons[1].dataset.productSlug = product.slug;
      buttons[1].setAttribute("aria-label", `Increase ${product.name} quantity`);
      buttons[1].disabled = item.quantity >= Math.min(product.stock, 99);
    }
  }
  for (const button of card.querySelectorAll("button")) {
    if (button.textContent.toLowerCase().includes("remove")) {
      button.dataset.cartAction = "remove";
      button.dataset.productSlug = product.slug;
    }
  }
}

function renderCart() {
  updateCartBadge();
  if (!location.pathname.includes("cart-checkout")) {
    return;
  }

  const main = document.querySelector("main");
  const list =
    main?.querySelector("section[data-cart-items]") ??
    [...(main?.querySelectorAll("section") ?? [])].find((section) =>
      section.querySelector("article")
    );
  if (list) {
    list.dataset.cartItems = "true";
  }
  const template =
    state.cartTemplate ?? list?.querySelector("article")?.cloneNode(true);
  if (!list || !template) {
    return;
  }
  state.cartTemplate = template;
  list.querySelectorAll("article").forEach((article) => article.remove());

  const heading = main.querySelector("h1");
  const count = state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  if (heading) {
    heading.textContent = `Shopping Cart & Checkout (${count} items)`;
  }

  if (!state.cartItems.length) {
    const empty = document.createElement("p");
    empty.textContent = "Your cart is empty. Browse deals to find something you love.";
    empty.style.cssText = "padding:28px 12px;text-align:center;color:#5f6368";
    list.append(empty);
  } else {
    for (const item of state.cartItems) {
      const card = template.cloneNode(true);
      updateCartCard(card, item);
      list.append(card);
    }
  }

  const totals = cartTotals(state.cartItems);
  const aside = main.querySelector("aside");
  if (aside) {
    updateSummaryRow(aside, "Items subtotal", formatMoney(totals.subtotalCents));
    updateSummaryRow(
      aside,
      "Express shipping",
      totals.shippingCents === 0 ? "FREE" : formatMoney(totals.shippingCents)
    );
    updateSummaryRow(aside, "Estimated tax", formatMoney(totals.taxCents));
    updateSummaryRow(aside, "Order Total", formatMoney(totals.amountCents));
    const placeOrder = aside.querySelector("#place-order-btn");
    if (placeOrder) {
      placeOrder.disabled = state.cartItems.length === 0;
      placeOrder.setAttribute("aria-disabled", String(state.cartItems.length === 0));
    }
  }
}

async function loadCart() {
  if (!state.session) {
    state.cartItems = readGuestCart();
    renderCart();
    return;
  }
  const { items } = await api("/cart");
  state.cartItems = items.map((item) => ({
    slug: item.products.slug,
    product: item.products,
    productId: item.product_id,
    quantity: item.quantity
  }));
  renderCart();
}

async function addToCart(product, quantity = 1) {
  if (!product) {
    showNotice("This product could not be identified.", { kind: "error" });
    return;
  }
  if (state.session) {
    if (!product.id) {
      showNotice("This product is not available in the live catalog.", {
        kind: "error"
      });
      return;
    }
    await api("/cart/items", {
      method: "POST",
      body: { productId: product.id, quantity }
    });
    await loadCart();
  } else {
    const items = readGuestCart();
    const existing = items.find((item) => item.product.slug === product.slug);
    const total = (existing?.quantity ?? 0) + quantity;
    if (total > Math.min(product.stock, 99)) {
      throw new Error("There is not enough stock for that quantity.");
    }
    if (existing) {
      existing.quantity = total;
    } else {
      items.push({ product, quantity });
    }
    saveGuestCart(items);
  }
  showNotice(`${product.name} added to your cart.`);
}

async function updateCartItem(slug, action) {
  const item = state.cartItems.find((cartItem) => cartItem.product.slug === slug);
  if (!item) {
    return;
  }
  let quantity = item.quantity;
  if (action === "increase") quantity += 1;
  if (action === "decrease") quantity -= 1;
  if (quantity > Math.min(item.product.stock, 99)) {
    throw new Error("There is not enough stock for that quantity.");
  }
  if (action === "remove" || quantity < 1) {
    if (state.session) {
      await api(`/cart/items/${item.product.id}`, { method: "DELETE" });
      await loadCart();
    } else {
      saveGuestCart(state.cartItems.filter((cartItem) => cartItem.product.slug !== slug));
    }
    return;
  }

  if (state.session) {
    await api(`/cart/items/${item.product.id}`, {
      method: "PUT",
      body: { quantity }
    });
    await loadCart();
  } else {
    saveGuestCart(
      state.cartItems.map((cartItem) =>
        cartItem.product.slug === slug ? { ...cartItem, quantity } : cartItem
      )
    );
  }
}

async function mergeGuestCart() {
  const guestItems = readGuestCart();
  if (!guestItems.length) {
    return;
  }
  for (const item of guestItems) {
    if (!item.product.id) {
      throw new Error(
        `${item.product.name} is not available in the live catalog and could not be synced.`
      );
    }
    await api(`/cart/items/${item.product.id}`, {
      method: "PUT",
      body: { quantity: item.quantity }
    });
  }
  localStorage.removeItem(cartStorageKey);
}

function setTextOnMatchingLeaf(root, pattern, value) {
  const leaf = [...root.querySelectorAll("*")].find(
    (element) =>
      element.children.length === 0 && pattern.test(element.textContent.trim())
  );
  if (leaf) {
    leaf.textContent = value;
  }
}

async function decorateProductDetail() {
  if (!location.pathname.includes("product-detail")) {
    return;
  }
  const slug = new URLSearchParams(location.search).get("product") || "sony-wh-1000xm5";
  let product = state.products.find((item) => item.slug === slug);
  if (state.catalogOnline) {
    try {
      ({ product } = await api(`/products/${encodeURIComponent(slug)}`));
    } catch (error) {
      showNotice(error.message, { kind: "error" });
      return;
    }
  }
  if (!product) {
    showNotice("This product is not in the storefront catalog.", { kind: "error" });
    return;
  }
  const heading = document.querySelector("main h1");
  if (heading) {
    heading.textContent = product.name;
  }
  document.title = `Bazaaro — ${product.name}`;
  setTextOnMatchingLeaf(
    document.querySelector("main"),
    /^\$\s*[\d,]+(?:\.\d{2})?$/,
    formatMoney(product.price_cents, product.currency)
  );
  for (const image of document.querySelectorAll("main img")) {
    image.src = product.image_url;
    image.alt = product.name;
  }
  const addButton = document.querySelector("#pdp-add-btn");
  if (addButton) {
    addButton.dataset.cartAction = "add";
    addButton.dataset.productSlug = product.slug;
  }
  setProductLink(document.querySelector("main"), product);
}

function decorateSearchResults() {
  if (!location.pathname.includes("search-listing")) {
    return;
  }
  const query = new URLSearchParams(location.search).get("q")?.trim() ?? "";
  const category = new URLSearchParams(location.search).get("category") ?? "";
  const search = document.querySelector(
    'input[aria-label="Search Bazaaro marketplace"]'
  );
  if (search && query) {
    search.value = query;
  }
  if (!query && !category) {
    return;
  }
  const term = query.toLocaleLowerCase();
  for (const card of document.querySelectorAll("main article[data-product-slug]")) {
    const product = state.products.find(
      (item) => item.slug === card.dataset.productSlug
    );
    const matchesText = !term ||
      `${product?.name ?? ""} ${product?.category ?? ""}`
        .toLocaleLowerCase()
        .includes(term);
    const matchesCategory =
      !category || product?.category.toLocaleLowerCase() === category.toLocaleLowerCase();
    card.hidden = !matchesText || !matchesCategory;
  }
}

function initializeMarketplaceLinks() {
  const supportPath = "/screens/support-policies/SupportPolicies.html";
  for (const link of document.querySelectorAll('a[href="#help"]')) {
    link.href = supportPath;
  }
  for (const link of document.querySelectorAll('a[href="#deals"]')) {
    link.href = "/screens/home-storefront/HomeStorefront.html#flash-deals";
  }
  for (const link of document.querySelectorAll(
    'a[href*="landing/LandingPage.html"]'
  )) {
    link.hidden = true;
  }

  const categories = [
    ["electronics", "Electronics & Audio"],
    ["kitchen", "Home & Kitchen"],
    ["fashion", "Fashion & Footwear"],
    ["computers", "Computers & Laptops"],
    ["essentials", "Daily Essentials"]
  ];
  for (const link of document.querySelectorAll(
    'header nav a[href*="search-listing"]'
  )) {
    const match = categories.find(([, category]) =>
      link.textContent.toLowerCase().includes(category.toLowerCase())
    );
    if (match) {
      link.href = `/screens/search-listing/SearchListing.html?category=${encodeURIComponent(match[1])}`;
    }
  }
}

function setTab(tabId, panelPrefix, tabPrefix) {
  const targetPanel = `${panelPrefix}${tabId}`;
  for (const panel of document.querySelectorAll(`[id^="${panelPrefix}"]`)) {
    panel.hidden = panel.id !== targetPanel;
  }
  for (const tab of document.querySelectorAll(`[id^="${tabPrefix}"]`)) {
    const selected = tab.id === `${tabPrefix}${tabId}`;
    tab.setAttribute("aria-selected", String(selected));
    tab.classList.toggle("opacity-60", !selected);
  }
}

function initializeTabs() {
  for (const tab of document.querySelectorAll('[id^="acc-tab-"]')) {
    tab.addEventListener("click", () => {
      setTab(tab.id.replace("acc-tab-", ""), "acc-panel-", "acc-tab-");
    });
  }
  for (const tab of document.querySelectorAll('[id^="sup-tab-"]')) {
    tab.addEventListener("click", () => {
      setTab(tab.id.replace("sup-tab-", ""), "sup-panel-", "sup-tab-");
    });
  }
  for (const tab of document.querySelectorAll('[id^="auth-tab-"]')) {
    tab.addEventListener("click", () => {
      const selected = tab.id.endsWith("signup") ? "signup" : "signin";
      for (const panel of document.querySelectorAll('[id^="auth-panel-"]')) {
        panel.hidden = panel.id !== `auth-panel-${selected}`;
      }
      for (const button of document.querySelectorAll('[id^="auth-tab-"]')) {
        button.setAttribute(
          "aria-selected",
          String(button.id === `auth-tab-${selected}`)
        );
      }
    });
  }
}

function addOrderCard(panel, order) {
  const article = document.createElement("article");
  article.className =
    "bg-light-surface-container-lowest rounded-lg shadow-sm overflow-hidden";
  const header = document.createElement("header");
  header.className =
    "bg-light-surface-container-low px-gutter-lg py-4 flex flex-wrap items-center justify-between gap-3";
  const heading = document.createElement("strong");
  heading.textContent = `${order.order_number} · ${new Date(order.created_at).toLocaleDateString()}`;
  const amount = document.createElement("span");
  amount.textContent = formatMoney(order.amount_cents, order.currency);
  const status = document.createElement("span");
  status.textContent = order.status === "paid" ? "Payment received" : "Payment pending";
  header.append(heading, amount, status);
  const items = document.createElement("ul");
  items.className = "p-gutter-lg flex flex-col gap-2";
  for (const item of order.order_items ?? []) {
    const row = document.createElement("li");
    row.textContent = `${item.product_name} · Qty ${item.quantity}`;
    items.append(row);
  }
  article.append(header, items);
  panel.append(article);
}

async function loadOrders() {
  const panel = document.querySelector("#acc-panel-orders");
  if (!panel) {
    return;
  }
  if (!state.session) {
    return;
  }
  const { orders } = await api("/orders");
  panel.querySelector("[data-order-placeholder]")?.remove();
  for (const article of panel.querySelectorAll("article")) {
    article.remove();
  }
  if (!orders.length) {
    const empty = document.createElement("p");
    empty.textContent = "Your orders will appear here after checkout.";
    panel.append(empty);
    return;
  }
  for (const order of orders) {
    addOrderCard(panel, order);
  }
}

function initializeAccountPage() {
  const ordersPanel = document.querySelector("#acc-panel-orders");
  if (ordersPanel) {
    for (const article of ordersPanel.querySelectorAll("article")) {
      article.remove();
    }
    const placeholder = document.createElement("p");
    placeholder.dataset.orderPlaceholder = "true";
    placeholder.textContent = "Sign in to view your order history.";
    ordersPanel.append(placeholder);
  }

  const profilePanel = document.querySelector("#acc-panel-profile");
  const accountHeading = document.querySelector("main h1");
  if (accountHeading?.textContent.trim() === "Rohan Deshmukh") {
    state.accountNameElement = accountHeading;
    accountHeading.textContent = "Your Account";
  }
  for (const paragraph of document.querySelectorAll("main p")) {
    if (paragraph.textContent.includes("rohan.deshmukh@bazaaro-shop.com")) {
      paragraph.textContent = "Sign in to view your account details.";
    }
  }
  if (!profilePanel) {
    return;
  }
  const addressSection = [...profilePanel.children].find((section) =>
    [...section.querySelectorAll("h2")].some((heading) =>
      heading.textContent.toLowerCase().includes("saved addresses")
    )
  );
  if (addressSection?.children[1]) {
    addressSection.children[1].replaceChildren();
    addressSection.children[1].dataset.savedAddresses = "true";
    const placeholder = document.createElement("p");
    placeholder.textContent = "Sign in to view saved addresses.";
    addressSection.children[1].append(placeholder);
  }
  const paymentSection = [...profilePanel.children].find((section) =>
    [...section.querySelectorAll("h2")].some((heading) =>
      heading.textContent.toLowerCase().includes("payment methods")
    )
  );
  if (paymentSection?.children[1]) {
    paymentSection.children[1].replaceChildren();
    const message = document.createElement("p");
    message.textContent =
      "Payments are securely handled by Razorpay during checkout. Card details are not stored by Bazaaro.";
    paymentSection.children[1].append(message);
  }
}

async function loadAccountDetails() {
  if (!state.session || !document.querySelector("#acc-panel-profile")) {
    return;
  }
  const [{ user }, { addresses }] = await Promise.all([
    api("/me"),
    api("/addresses")
  ]);
  if (state.accountNameElement) {
    state.accountNameElement.textContent = user.fullName || user.email || "Your Account";
  }
  const list = document.querySelector("#acc-panel-profile [data-saved-addresses]");
  if (!list) {
    return;
  }
  list.replaceChildren();
  if (!addresses.length) {
    const empty = document.createElement("p");
    empty.textContent = "No saved addresses yet. Add one during checkout.";
    list.append(empty);
    return;
  }
  for (const address of addresses) {
    const card = document.createElement("div");
    card.className =
      "rounded-md bg-light-surface-container-low p-gutter-md text-light-on-surface";
    const recipient = document.createElement("strong");
    recipient.textContent = address.recipient;
    const details = document.createElement("p");
    details.className = "mt-1 text-sm text-light-on-surface-variant";
    details.textContent = [
      address.address_line1,
      address.address_line2,
      address.city,
      address.region,
      address.postal_code,
      address.country_code
    ]
      .filter(Boolean)
      .join(", ");
    card.append(recipient, details);
    list.append(card);
  }
}

async function searchOrders(form) {
  const input = form.querySelector('input[type="text"]');
  const orderNumber = input?.value.trim();
  if (!orderNumber) {
    return;
  }
  if (!state.session) {
    location.href = `/screens/auth-login/SignIn.html?next=${encodeURIComponent("/screens/account-orders/AccountOrders.html")}`;
    return;
  }
  let result = form.querySelector("[data-order-result]");
  if (!result) {
    result = document.createElement("p");
    result.dataset.orderResult = "true";
    result.setAttribute("aria-live", "polite");
    form.after(result);
  }
  try {
    const { order } = await api(`/orders/${encodeURIComponent(orderNumber)}`);
    result.textContent = `${order.order_number}: ${order.status}. Total ${formatMoney(order.amount_cents, order.currency)}.`;
  } catch (error) {
    result.textContent = error.message;
  }
}

function authCallbackUrl() {
  const callback = new URL("/screens/auth-login/SignIn.html", location.origin);
  const next = new URLSearchParams(location.search).get("next");
  if (next?.startsWith("/screens/")) {
    callback.searchParams.set("next", next);
  }
  return callback.toString();
}

function postAuthDestination() {
  const next = new URLSearchParams(location.search).get("next");
  return next?.startsWith("/screens/") && !next.startsWith("/screens/auth-login/")
    ? next
    : "/screens/account-orders/AccountOrders.html";
}

function showOnboarding(user) {
  for (const element of document.querySelectorAll("[data-auth-options], #auth-panel-signin, #auth-panel-signup")) {
    element.hidden = true;
  }
  const heading = document.querySelector("main h1");
  if (heading) {
    heading.textContent = "Welcome to Bazaaro";
  }
  const intro = document.querySelector('section[aria-label="Authentication"] > div p');
  if (intro) {
    intro.textContent = "Just one more step to personalize your account.";
  }
  const form = document.querySelector("#auth-onboarding");
  const fullName = user.fullName ||
    state.session?.user?.user_metadata?.full_name ||
    state.session?.user?.user_metadata?.name ||
    state.session?.user?.email?.split("@")[0] ||
    "";
  const input = form?.elements.namedItem("fullName");
  if (input && !input.value) {
    input.value = fullName;
  }
  if (form) {
    form.hidden = false;
  }
}

async function routeAuthenticatedUser() {
  if (!state.session || state.authRouting) {
    return;
  }
  state.authRouting = true;
  try {
    const { user } = await api("/me");
    const isAuthPage = location.pathname.includes("/screens/auth-login/SignIn.html");
    if (!user.onboardingComplete) {
      if (isAuthPage) {
        showOnboarding(user);
      } else {
        const next = `${location.pathname}${location.search}${location.hash}`;
        location.href = `/screens/auth-login/SignIn.html?next=${encodeURIComponent(next)}`;
      }
      return;
    }
    await mergeGuestCart();
    if (isAuthPage) {
      location.href = postAuthDestination();
    }
  } finally {
    state.authRouting = false;
  }
}

async function handleAuthForm(form) {
  if (!authClient) {
    showNotice("Authentication is not configured. Add the Supabase public URL and anon key to .env.", {
      kind: "error",
      persistent: true
    });
    return;
  }
  const inputs = [...form.querySelectorAll("input")];
  const email = inputs.find((input) => input.type === "email")?.value.trim();
  const password = inputs.find((input) => input.type === "password")?.value;
  if (form.id === "auth-panel-signup") {
    const fullName = inputs.find((input) => input.type === "text")?.value.trim();
    const { data, error } = await authClient.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: authCallbackUrl()
      }
    });
    if (error) {
      throw new Error(error.message);
    }
    if (!data.session) {
      showNotice("Check your email to confirm your new account before signing in.", {
        persistent: true
      });
      return;
    }
    state.session = data.session;
  } else {
    const { data, error } = await authClient.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(error.message);
    }
    state.session = data.session;
  }
  await routeAuthenticatedUser();
}

async function handleGoogleSignIn() {
  if (!authClient) {
    throw new Error(
      "Authentication is not configured. Add the Supabase public URL and anon key to .env."
    );
  }
  const { error } = await authClient.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: authCallbackUrl() }
  });
  if (error) {
    throw new Error(error.message);
  }
}

async function handleOnboarding(form) {
  if (!form.reportValidity()) {
    return;
  }
  const fullName = String(new FormData(form).get("fullName") ?? "").trim();
  await api("/me", {
    method: "PATCH",
    body: { fullName }
  });
  await routeAuthenticatedUser();
}

async function beginCheckout() {
  if (!state.shippingAddress) {
    showNotice("Enter and save your shipping address before checkout.", {
      kind: "error"
    });
    document.querySelector("form[data-shipping-address]")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
    return;
  }
  if (!state.session) {
    location.href = `/screens/auth-login/SignIn.html?next=${encodeURIComponent("/screens/cart-checkout/CartCheckout.html")}`;
    return;
  }
  if (!state.shippingAddress.id) {
    const { address } = await api("/addresses", {
      method: "POST",
      body: state.shippingAddress
    });
    state.shippingAddress = address;
  }
  const { orderId, razorpayOrderId, keyId, amount, currency, prefill } = await api(
    "/checkout/orders",
    { method: "POST", body: { addressId: state.shippingAddress.id } }
  );
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.async = true;
  try {
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = () =>
        reject(new Error("Razorpay Checkout could not be loaded."));
      document.head.append(script);
    });
  } catch (error) {
    await api(`/checkout/orders/${orderId}/cancel`, { method: "POST" });
    await loadCart();
    throw error;
  }

  let verified = false;
  const checkout = new window.Razorpay({
    key: keyId,
    amount,
    currency,
    name: "Bazaaro",
    description: "Marketplace order",
    order_id: razorpayOrderId,
    prefill,
    theme: { color: "#315c72" },
    handler: async (payment) => {
      try {
        const result = await api("/checkout/verify", {
          method: "POST",
          body: payment
        });
        verified = true;
        showNotice(`Payment received. Order ${result.orderNumber} is confirmed.`);
        window.setTimeout(() => {
          location.href = "/screens/account-orders/AccountOrders.html";
        }, 1400);
      } catch (error) {
        showNotice(error.message, { kind: "error", persistent: true });
      }
    },
    modal: {
      ondismiss: async () => {
        if (!verified) {
          try {
            await api(`/checkout/orders/${orderId}/cancel`, { method: "POST" });
            await loadCart();
          } catch (error) {
            showNotice(error.message, { kind: "error" });
          }
        }
      }
    }
  });
  checkout.open();
}

function bindPageActions() {
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    if (button.id === "google-signin-btn") {
      event.preventDefault();
      try {
        await handleGoogleSignIn();
      } catch (error) {
        showNotice(error.message, { kind: "error", persistent: true });
      }
      return;
    }
    if (button.dataset.clearAddress) {
      const form = button.closest("form");
      form?.reset();
      state.shippingAddress = null;
      localStorage.removeItem(addressStorageKey);
      const status = form?.querySelector("[data-address-status]");
      if (status) {
        status.textContent = "Address form cleared.";
      }
      return;
    }
    try {
      if (button.dataset.cartAction === "add") {
        event.preventDefault();
        const product =
          state.products.find((item) => item.slug === button.dataset.productSlug) ??
          matchProduct(button.closest("article") ?? button);
        const quantity =
          Number(document.querySelector("#pdp-qty")?.value) || 1;
        await addToCart(product, quantity);
        return;
      }
      if (
        ["increase", "decrease", "remove"].includes(button.dataset.cartAction)
      ) {
        event.preventDefault();
        await updateCartItem(
          button.dataset.productSlug,
          button.dataset.cartAction
        );
        return;
      }
      if (button.id === "place-order-btn") {
        event.preventDefault();
        await beginCheckout();
      }
    } catch (error) {
      showNotice(error.message, { kind: "error" });
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target;
    const searchInput = form.querySelector(
      'input[aria-label="Search Bazaaro marketplace"]'
    );
    if (searchInput) {
      event.preventDefault();
      const query = searchInput.value.trim();
      location.href = `/screens/search-listing/SearchListing.html${query ? `?q=${encodeURIComponent(query)}` : ""}`;
      return;
    }
    if (form.id === "auth-panel-signin" || form.id === "auth-panel-signup") {
      event.preventDefault();
      try {
        await handleAuthForm(form);
      } catch (error) {
        showNotice(error.message, { kind: "error", persistent: true });
      }
      return;
    }
    if (form.id === "auth-onboarding") {
      event.preventDefault();
      try {
        await handleOnboarding(form);
      } catch (error) {
        showNotice(error.message, { kind: "error", persistent: true });
      }
      return;
    }
    if (form.dataset.shippingAddress) {
      event.preventDefault();
      try {
        await saveAddress(form);
      } catch (error) {
        showNotice(error.message, { kind: "error" });
      }
      return;
    }
    if (document.querySelector("#acc-panel-orders")?.contains(form)) {
      event.preventDefault();
      await searchOrders(form);
    }
  });

  document.addEventListener("click", async (event) => {
    const link = event.target.closest("a");
    if (link && /^buy now$/i.test(link.textContent.trim())) {
      event.preventDefault();
      try {
        const product = state.products.find(
          (item) =>
            item.slug === new URLSearchParams(location.search).get("product")
        ) ?? state.products[0];
        await addToCart(product);
        location.href = "/screens/cart-checkout/CartCheckout.html";
      } catch (error) {
        showNotice(error.message, { kind: "error" });
      }
      return;
    }
    if (link && /sign out/i.test(link.textContent)) {
      event.preventDefault();
      if (authClient) {
        const { error } = await authClient.auth.signOut();
        if (error) {
          showNotice(error.message, { kind: "error" });
          return;
        }
      }
      location.href = "/screens/auth-login/SignIn.html";
    }
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    if (button.textContent.toLowerCase().includes("add address")) {
      location.href = "/screens/cart-checkout/CartCheckout.html";
    } else if (button.textContent.toLowerCase().includes("add card")) {
      showNotice(
        "Choose a payment method securely in Razorpay Checkout."
      );
    }
  });
}

async function loadCatalog() {
  if (!authClient) {
    state.products = previewProducts;
    state.catalogOnline = false;
    showNotice(
      "Preview catalog is active. Configure Supabase to enable accounts, stock, and payments.",
      { persistent: true }
    );
    decorateCatalogCards();
    decorateSearchResults();
    await decorateProductDetail();
    return;
  }
  try {
    const { products } = await api("/products");
    state.products = products;
    state.catalogOnline = true;
  } catch {
    state.products = previewProducts;
    state.catalogOnline = false;
    showNotice(
      "Preview catalog is active. Configure Supabase to enable accounts, stock, and payments.",
      { persistent: true }
    );
  }
  decorateCatalogCards();
  decorateSearchResults();
  await decorateProductDetail();
}

async function initialize() {
  initializeTabs();
  bindPageActions();
  initializeAddressForm();
  initializeAccountPage();
  initializeMarketplaceLinks();
  await loadCatalog();

  if (authClient) {
    const { data, error } = await authClient.auth.getSession();
    if (error) {
      showNotice(error.message, { kind: "error" });
    }
    state.session = data.session;
    authClient.auth.onAuthStateChange((event, session) => {
      state.session = session;
      window.setTimeout(async () => {
        try {
          if (session && ["INITIAL_SESSION", "SIGNED_IN"].includes(event)) {
            await routeAuthenticatedUser();
          } else if (session) {
            await mergeGuestCart();
          }
          await loadAddress();
          await loadCart();
          await loadOrders();
          await loadAccountDetails();
        } catch (error) {
          showNotice(error.message, { kind: "error" });
        }
      }, 0);
    });
  }

  try {
    await loadAddress();
    await loadCart();
    await loadOrders();
    await loadAccountDetails();
  } catch (error) {
    showNotice(error.message, { kind: "error" });
  }
}

initialize().catch((error) => {
  showNotice(error.message || "The storefront could not be initialized.", {
    kind: "error"
  });
});
