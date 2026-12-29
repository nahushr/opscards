import type {
  AddEditWebTemplateData,
  AddEditWebTemplateLabels,
  AddEditWebTemplateOptions,
  AddEditWebTemplatePaymentPlatform,
} from "@simplishelf/opscards";

export const webTemplatePaymentPlatforms: AddEditWebTemplatePaymentPlatform[] = [
  {
    id: "STRIPE",
    name: "Stripe",
    description: "Global cards, wallets, bank debits & BNPL",
    badge: "S",
    accentColor: "#635bff",
    methods: [
      { value: "STRIPE_CARDS_VISA", label: "Visa (Credit & Debit)" },
      { value: "STRIPE_CARDS_MASTERCARD", label: "Mastercard (Credit & Debit)" },
      { value: "STRIPE_CARDS_AMEX", label: "American Express" },
      { value: "STRIPE_CARDS_DISCOVER", label: "Discover & Diners" },
      { value: "STRIPE_CARDS_JCB", label: "JCB" },
      { value: "STRIPE_CARDS_UNIONPAY", label: "UnionPay" },
      { value: "STRIPE_APPLE_PAY", label: "Apple Pay" },
      { value: "STRIPE_GOOGLE_PAY", label: "Google Pay" },
      { value: "STRIPE_LINK", label: "Stripe Link" },
      { value: "STRIPE_CASH_APP", label: "Cash App Pay" },
      { value: "STRIPE_AMAZON_PAY", label: "Amazon Pay" },
      { value: "STRIPE_ACH", label: "US Bank Account (ACH)" },
      { value: "STRIPE_SEPA", label: "SEPA Direct Debit" },
      { value: "STRIPE_IDEAL", label: "iDEAL" },
      { value: "STRIPE_BANCONTACT", label: "Bancontact" },
      { value: "STRIPE_GIROPAY", label: "Giropay" },
      { value: "STRIPE_EPS", label: "EPS" },
      { value: "STRIPE_P24", label: "Przelewy24 (P24)" },
      { value: "STRIPE_KLARNA", label: "Klarna (BNPL)" },
      { value: "STRIPE_AFFIRM", label: "Affirm (BNPL)" },
      { value: "STRIPE_AFTERPAY", label: "Afterpay / Clearpay" },
      { value: "STRIPE_ALIPAY", label: "Alipay" },
      { value: "STRIPE_WECHAT_PAY", label: "WeChat Pay" },
      { value: "STRIPE_WIRE", label: "Bank Transfer / Wire" },
    ],
  },
  {
    id: "RAZORPAY",
    name: "Razorpay",
    description: "UPI, Indian cards, netbanking, wallets & EMI",
    badge: "R",
    accentColor: "#0c2451",
    methods: [
      { value: "RAZORPAY_UPI_GPAY", label: "UPI · Google Pay" },
      { value: "RAZORPAY_UPI_PHONEPE", label: "UPI · PhonePe" },
      { value: "RAZORPAY_UPI_PAYTM", label: "UPI · Paytm" },
      { value: "RAZORPAY_UPI_BHIM", label: "UPI · BHIM / QR" },
      { value: "RAZORPAY_UPI_AUTOPAY", label: "UPI AutoPay" },
      { value: "RAZORPAY_CREDIT_CARDS", label: "Credit Cards (Visa/MC/Amex)" },
      { value: "RAZORPAY_DEBIT_CARDS", label: "Debit Cards (Visa/MC/RuPay)" },
      { value: "RAZORPAY_RUPAY", label: "RuPay Cards" },
      { value: "RAZORPAY_MAESTRO", label: "Maestro Cards" },
      { value: "RAZORPAY_NETBANKING", label: "Netbanking (50+ banks)" },
      { value: "RAZORPAY_WALLET_PAYTM", label: "Paytm Wallet" },
      { value: "RAZORPAY_WALLET_PHONEPE", label: "PhonePe Wallet" },
      { value: "RAZORPAY_WALLET_AMAZON", label: "Amazon Pay Balance" },
      { value: "RAZORPAY_WALLET_MOBIKWIK", label: "MobiKwik Wallet" },
      { value: "RAZORPAY_WALLET_FREECHARGE", label: "Freecharge Wallet" },
      { value: "RAZORPAY_WALLET_AIRTEL", label: "Airtel Money" },
      { value: "RAZORPAY_CARD_EMI", label: "Credit & Debit Card EMI" },
      { value: "RAZORPAY_NO_COST_EMI", label: "No-Cost EMI" },
      { value: "RAZORPAY_CARDLESS_EMI", label: "Cardless EMI (Axio/Zest)" },
      { value: "RAZORPAY_PAY_LATER", label: "Pay Later (Simpl/LazyPay)" },
      { value: "RAZORPAY_BANK_TRANSFER", label: "Bank Transfer (NEFT/RTGS/IMPS)" },
      { value: "RAZORPAY_INTL_CARDS", label: "International Cards" },
    ],
  },
  {
    id: "PAYPAL",
    name: "PayPal",
    description: "PayPal wallet, Pay Later, Venmo & local methods",
    badge: "P",
    accentColor: "#003087",
    methods: [
      { value: "PAYPAL_BALANCE", label: "PayPal Balance" },
      { value: "PAYPAL_PAY_IN_4", label: "PayPal Pay in 4" },
      { value: "PAYPAL_CREDIT", label: "PayPal Credit / Monthly" },
      { value: "PAYPAL_GUEST_CARDS", label: "Guest Credit & Debit Cards" },
      { value: "PAYPAL_VENMO", label: "Venmo (US)" },
      { value: "PAYPAL_APPLE_PAY", label: "Apple Pay via PayPal" },
      { value: "PAYPAL_GOOGLE_PAY", label: "Google Pay via PayPal" },
      { value: "PAYPAL_SEPA", label: "SEPA Direct Debit" },
      { value: "PAYPAL_IDEAL", label: "iDEAL" },
      { value: "PAYPAL_BANCONTACT", label: "Bancontact" },
      { value: "PAYPAL_BLIK", label: "BLIK" },
      { value: "PAYPAL_P24", label: "Przelewy24 (P24)" },
      { value: "PAYPAL_EPS", label: "EPS" },
      { value: "PAYPAL_MULTIBANCO", label: "Multibanco" },
      { value: "PAYPAL_MYBANK", label: "MyBank" },
      { value: "PAYPAL_TRUSTLY", label: "Trustly" },
    ],
  },
  {
    id: "GPAY",
    name: "Google Pay",
    description: "Express checkout with tokenized cards & UPI",
    badge: "G",
    accentColor: "#1a73e8",
    methods: [
      { value: "GPAY_EXPRESS", label: "Google Pay Express Checkout" },
      { value: "GPAY_CREDIT_VISA", label: "Saved Visa Credit Card" },
      { value: "GPAY_CREDIT_MC", label: "Saved Mastercard Credit Card" },
      { value: "GPAY_CREDIT_AMEX", label: "Saved Amex Credit Card" },
      { value: "GPAY_CREDIT_DISCOVER", label: "Saved Discover Card" },
      { value: "GPAY_DEBIT_CARDS", label: "Saved Debit Cards" },
      { value: "GPAY_VIRTUAL_CARD", label: "Tokenized Virtual Card" },
      { value: "GPAY_UPI", label: "UPI via Google Pay (India)" },
      { value: "GPAY_BANK_LINKED", label: "Linked Bank Account" },
      { value: "GPAY_PAYPAL_LINKED", label: "PayPal Linked to GPay" },
      { value: "GPAY_GIFT_CARDS", label: "Gift & Rewards Cards" },
    ],
  },
];

export const webTemplateOptions: AddEditWebTemplateOptions = {
  paymentPlatforms: webTemplatePaymentPlatforms,
  paymentMethods: webTemplatePaymentPlatforms.flatMap((platform) =>
    platform.methods.map((method) => ({
      value: method.value,
      label: `${platform.name} · ${method.label}`,
    })),
  ),
  filterOptions: [
    { value: "productDetails", label: "Keyword / title" },
    { value: "brand", label: "Brand" },
    { value: "categoryId", label: "Category" },
    { value: "condition", label: "Condition" },
    { value: "colorLabel", label: "Color" },
    { value: "sizeLabel", label: "Size / variant" },
    { value: "price", label: "Price" },
    { value: "discount", label: "Discount" },
    { value: "length", label: "Dimensions" },
    { value: "weightKgs", label: "Weight" },
    { value: "isHazardous", label: "Hazardous material" },
  ],
  sortOptions: [
    { value: "productId", label: "Newest / default" },
    { value: "title", label: "Title" },
    { value: "brand", label: "Brand" },
    { value: "price", label: "Price" },
    { value: "discount", label: "Discount" },
    { value: "createdAt", label: "Date added" },
  ],
  themeModes: [
    { value: "SYSTEM", label: "System default" },
    { value: "LIGHT", label: "Light" },
    { value: "DARK", label: "Dark" },
  ],
  products: [
    { id: 501, label: "Trail Shell Jacket · $228" },
    { id: 502, label: "Everyday Fleece · $96" },
    { id: 503, label: "Ridge Hiker Pack · $148" },
    { id: 504, label: "Merino Base Layer · $84" },
    { id: 505, label: "Summit Insulated Vest · $176" },
    { id: 506, label: "Field Notes Cap · $38" },
  ],
};

const storefrontProject: AddEditWebTemplateData["websiteProject"] = {
  folders: ["assets", "components", "data", "pages", "scripts", "styles"],
  files: [
    {
      path: "index.html",
      contentEncoding: "UTF-8",
      contentType: "text/html",
      content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="{{PRIMARY_COLOR}}" />
    <title>{{STORE_NAME}} · Outdoor essentials</title>
    <link rel="stylesheet" href="/styles/site.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/" aria-label="{{STORE_NAME}} home"><img src="{{STORE_LOGO}}" alt="{{STORE_NAME}} logo" /></a>
      <nav aria-label="Store navigation"><a href="/products">Shop</a><a href="/pages/our-story.html">Our story</a><a href="/pages/contact.html">Contact</a></nav>
      <a class="bag" href="/cart">Bag <span>02</span></a>
    </header>
    <main>
      <section class="hero">
        <p class="eyebrow">Built for the long way round</p>
        <h1>Outside is<br /><em>always open.</em></h1>
        <p class="hero-copy">Thoughtful layers and trail-ready gear, made for whatever the day becomes.</p>
        <a class="button" href="/products">Explore the collection <span aria-hidden="true">↗</span></a>
        <div class="hero-stamp">FIELD<br />NOTES<br /><b>№ 04</b></div>
      </section>
      <section class="collection">
        <div><p class="eyebrow">A considered kit</p><h2>Go a little further.</h2></div>
        <div class="product-grid">
          <article><div class="product-art product-art-one">01</div><h3>Trail Shell Jacket</h3><p>Weather ready · $228</p></article>
          <article><div class="product-art product-art-two">02</div><h3>Ridge Hiker Pack</h3><p>Made to roam · $148</p></article>
          <article><div class="product-art product-art-three">03</div><h3>Summit Insulated Vest</h3><p>Layer lightly · $176</p></article>
        </div>
      </section>
    </main>
    <footer><span>{{STORE_NAME}}</span><span>Good gear. More outside.</span></footer>
    <script src="/scripts/site.js"></script>
  </body>
</html>`,
    },
    {
      path: "styles/site.css",
      contentEncoding: "UTF-8",
      contentType: "text/css",
      content: `:root{font-family:Inter,Arial,sans-serif;color:#1b2822;background:#f6f5f0}*{box-sizing:border-box}body{margin:0}.site-header{height:78px;display:flex;align-items:center;justify-content:space-between;padding:0 6vw;border-bottom:1px solid #dcded6;background:#f6f5f0}.brand img{width:170px;max-height:42px;object-fit:contain}.site-header nav{display:flex;gap:34px}.site-header a,footer{color:#253a30;text-decoration:none;font-size:12px;letter-spacing:.1em;text-transform:uppercase}.bag span{padding:6px 8px;border-radius:50%;background:#e5eadf}.hero{position:relative;min-height:490px;padding:70px 10vw 66px;background:linear-gradient(112deg,#dce7d6 0%,#edf0e8 52%,#d9e1d7 100%);overflow:hidden}.eyebrow{font-size:10px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:#4c6a57}.hero h1{margin:20px 0 16px;font-family:Georgia,serif;font-size:clamp(48px,7vw,88px);font-weight:400;line-height:.93;letter-spacing:-.055em}.hero h1 em{color:#496b55}.hero-copy{max-width:370px;color:#56665c;line-height:1.7}.button{display:inline-flex;margin-top:18px;padding:14px 18px;background:{{PRIMARY_COLOR}};color:white;text-decoration:none;font-size:11px;font-weight:700;letter-spacing:.08em}.button span{margin-left:28px}.hero-stamp{position:absolute;right:10vw;bottom:52px;color:#496b55;font:700 11px/1.5 Arial,sans-serif;letter-spacing:.18em;transform:rotate(-8deg)}.hero-stamp b{font-family:Georgia,serif;font-size:17px}.collection{padding:62px 8vw 70px}.collection h2{margin:10px 0 26px;font:400 clamp(32px,4vw,48px)/1 Georgia,serif;letter-spacing:-.04em}.product-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.product-art{display:grid;place-items:center;min-height:210px;color:#f2f3ed;font:italic 52px Georgia,serif}.product-art-one{background:linear-gradient(145deg,#738a72,#b7c2ae)}.product-art-two{background:linear-gradient(145deg,#777d6e,#b9a987)}.product-art-three{background:linear-gradient(145deg,#52685a,#a9b4a5)}.product-grid h3{margin:13px 0 4px;font-size:13px}.product-grid p{margin:0;color:#748078;font-size:11px}footer{display:flex;justify-content:space-between;padding:22px 8vw;border-top:1px solid #dcded6;font-size:10px}@media(max-width:620px){.site-header{padding:0 20px}.site-header nav{display:none}.hero{min-height:430px;padding:62px 24px}.hero-stamp{right:24px;bottom:26px}.collection{padding:46px 20px}.product-grid{grid-template-columns:1fr 1fr}.product-grid article:last-child{display:none}footer{padding:18px 20px;gap:16px;flex-wrap:wrap}}`,
    },
    {
      path: "scripts/site.js",
      contentEncoding: "UTF-8",
      contentType: "text/javascript",
      content: `document.querySelectorAll('a[href^="/"]').forEach(link=>link.addEventListener('click',()=>{link.dataset.navigationRequested='true'}));`,
    },
  ],
};

export const initialWebTemplateData: AddEditWebTemplateData = {
  templateName: "Northstar Outdoor Store",
  domain: "northstar-outdoor",
  logoUrl: "https://placehold.co/340x90/f6f5f0/253a30?text=NORTHSTAR+OUTDOOR",
  isPublished: true,
  notes: "Seasonal outdoor storefront with the spring collection featured first.",
  productIds: [501, 503, 505],
  paymentMethods: [
    "STRIPE_CARDS_VISA",
    "STRIPE_CARDS_MASTERCARD",
    "STRIPE_CARDS_AMEX",
    "STRIPE_APPLE_PAY",
    "STRIPE_GOOGLE_PAY",
    "PAYPAL_BALANCE",
    "PAYPAL_PAY_IN_4",
    "RAZORPAY_UPI_GPAY",
    "RAZORPAY_CREDIT_CARDS",
    "GPAY_EXPRESS",
  ],
  filterOptions: ["productDetails", "brand", "categoryId", "colorLabel", "sizeLabel", "price", "discount"],
  sortOptions: ["productId", "title", "price", "createdAt"],
  themeColor: "#496b55",
  themeMode: "LIGHT",
  themeToggleEnabled: true,
  websiteProject: storefrontProject,
  previewValues: {
    STORE_NAME: "Northstar Outfitters",
    STORE_LOGO: "https://placehold.co/340x90/f6f5f0/253a30?text=NORTHSTAR+OUTDOOR",
    PRIMARY_COLOR: "#496b55",
  },
};

export const webTemplateLabels: AddEditWebTemplateLabels = {
  title: "Add or edit storefront template",
  subtitle: "Set up the storefront identity, browsing controls, products, and editable website files.",
  identityTitle: "Storefront identity",
  identitySubtitle: "Choose the logo, domain, template name, and publish state.",
  logoUrl: "Storefront logo",
  domain: "Storefront name or domain",
  checkAvailability: "Check availability",
  templateName: "Template name",
  publishImmediately: "Publish storefront immediately",
  controlsTitle: "Storefront controls",
  controlsSubtitle: "Choose payment methods, catalog browsing options, and theme behavior.",
  paymentMethods: "Payment methods",
  filterOptions: "Catalog filters",
  sortOptions: "Catalog sorting",
  themeTitle: "Storefront theme",
  themeColor: "Theme color",
  themeMode: "Theme mode",
  themeToggleEnabled: "Allow shoppers to switch theme",
  websiteProjectTitle: "Website project",
  websiteProjectSubtitle: "Edit storefront files and inspect their live preview.",
  productsTitle: "Products shown in this storefront",
  productsSubtitle: "Select the products included in this storefront catalog.",
  products: "Available products",
  notesTitle: "Notes",
  notesSubtitle: "Add optional context for this storefront.",
  notes: "Storefront notes",
  save: "Save storefront template",
  saving: "Saving…",
};
