import { useState } from "react";
import { AddEditWebTemplate, type AddEditWebTemplateData } from "@simplishelf/opscards";
import { productGridProps } from "../../Products/data/productgrid-data";
import {
  initialWebTemplateData,
  webTemplateLabels,
  webTemplateOptions,
  webTemplatePaymentPlatforms,
} from "../data/web-template-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AddEditWebTemplateExample(): JSX.Element {
  const [data, setData] = useState<AddEditWebTemplateData>(initialWebTemplateData);

  const updateField = <K extends keyof AddEditWebTemplateData>(
    field: K,
    value: AddEditWebTemplateData[K],
  ): void => {
    setData((current) => ({ ...current, [field]: value }));
    logToShowcaseConsole({ field }, "Storefront template field changed");
  };

  const handleFillTestData = (): void => {
    const sampleProductIds = [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008];
    const allPaymentMethods = webTemplatePaymentPlatforms.flatMap((platform) =>
      platform.methods.slice(0, 6).map((method) => String(method.value)),
    );
    const fullProject: AddEditWebTemplateData["websiteProject"] = {
      folders: ["assets", "components", "data", "pages", "scripts", "styles"],
      files: [
        ...initialWebTemplateData.websiteProject.files,
        {
          path: "pages/our-story.html",
          contentEncoding: "UTF-8",
          contentType: "text/html",
          content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Our Story · {{STORE_NAME}}</title>
    <link rel="stylesheet" href="/styles/site.css" />
  </head>
  <body>
    <main class="collection">
      <p class="eyebrow">Built to last</p>
      <h1>Our story</h1>
      <p class="hero-copy">Founded with a simple promise: durable gear, transparent sourcing, and zero compromise outdoors.</p>
    </main>
  </body>
</html>`,
        },
        {
          path: "pages/contact.html",
          contentEncoding: "UTF-8",
          contentType: "text/html",
          content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Contact · {{STORE_NAME}}</title>
    <link rel="stylesheet" href="/styles/site.css" />
  </head>
  <body>
    <main class="collection">
      <p class="eyebrow">Support</p>
      <h1>Get in touch</h1>
      <p class="hero-copy">Questions about sizing, orders, or returns? Email support@simplishelf.io anytime.</p>
    </main>
  </body>
</html>`,
        },
        {
          path: "components/announcement-bar.html",
          contentEncoding: "UTF-8",
          contentType: "text/html",
          content: `<div class="announcement-bar" style="background:{{PRIMARY_COLOR}};color:#fff;text-align:center;padding:8px 16px;font-size:12px;">Free express shipping on orders over $95 · 30-day returns</div>`,
        },
        {
          path: "data/catalog.json",
          contentEncoding: "UTF-8",
          contentType: "application/json",
          content: JSON.stringify(
            {
              featuredProductIds: sampleProductIds,
              currency: "USD",
              freeShippingThreshold: 95,
              enabledPlatforms: ["STRIPE", "RAZORPAY", "PAYPAL", "GPAY"],
            },
            null,
            2,
          ),
        },
      ],
    };

    const nextData: AddEditWebTemplateData = {
      ...initialWebTemplateData,
      templateName: "SimpliShelf Flagship Storefront",
      domain: "flagship.simplishelf.io",
      isPublished: true,
      themeColor: "#087d70",
      themeMode: "LIGHT",
      themeToggleEnabled: true,
      productIds: sampleProductIds,
      paymentMethods: allPaymentMethods,
      filterOptions: webTemplateOptions.filterOptions.map((opt) => String(opt.value)),
      sortOptions: webTemplateOptions.sortOptions.map((opt) => String(opt.value)),
      notes: "Filled with complete test data: 8 featured products, 24 payment methods across all 4 gateways, full filter/sort catalog controls, and a 7-file multi-page storefront project.",
      websiteProject: fullProject,
    };

    setData(nextData);
    logToShowcaseConsole(
      {
        products: nextData.productIds.length,
        paymentMethods: nextData.paymentMethods.length,
        projectFiles: nextData.websiteProject.files.length,
      },
      "Filled storefront template with test data",
    );
  };

  return (
    <AddEditWebTemplate
      data={data}
      options={webTemplateOptions}
      labels={webTemplateLabels}
      productGridProps={productGridProps}
      onFieldChange={updateField}
      onFillTestData={handleFillTestData}
      onCheckDomain={(domain) => logToShowcaseConsole({ domain }, "Storefront domain availability requested")}
      onSave={(template) => logToShowcaseConsole({
        templateName: template.templateName,
        domain: template.domain,
        productCount: template.productIds.length,
        projectFileCount: template.websiteProject.files.length,
      }, "Saved storefront template draft")}
    />
  );
}
