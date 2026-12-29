# OpsCards MCP Server

Zero-dependency stdio **Model Context Protocol (MCP)** server bundled inside the **`@simplishelf/opscards`** npm package (`bin: opscards-mcp`).

It does **not** depend on `examples/`. All component registry and module discovery tools work standalone right out of the npm package. Live catalog/metrics tools optionally accept your own JSON data directory via `--data-dir <path>` or `OPSCARDS_DATA_DIR`.

## Connect via npm (`npx`)

### 1. Products Tab Only
```json
{
  "mcpServers": {
    "opscards-products": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "products"]
    }
  }
}
```

### 2. Content & Storefront Tab Only
```json
{
  "mcpServers": {
    "opscards-content-storefront": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "content-storefront"]
    }
  }
}
```

### 3. Miscellaneous Tab Only
```json
{
  "mcpServers": {
    "opscards-miscellaneous": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "miscellaneous"]
    }
  }
}
```

### 4. Navigation Tab Only
```json
{
  "mcpServers": {
    "opscards-navigation": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "navigation"]
    }
  }
}
```

### 5. Entire OpsCards Project
```json
{
  "mcpServers": {
    "opscards": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "all"]
    }
  }
}
```

### 6. With Your Own Catalog Data (`--data-dir`)
```json
{
  "mcpServers": {
    "opscards-products": {
      "command": "npx",
      "args": ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "products", "--data-dir", "/path/to/your/data"]
    }
  }
}
```

Expected optional JSON files inside `--data-dir`:
- `serverProducts.json`
- `serverProductVariants.json`
- `serverProductCategories.json`
- `serverProductVariantPickupLocationMappings.json`

## Local Repo Usage
```bash
npm run mcp:products
npm run mcp:all
```

## Available Tools
- **Products scope (`--scope products`):**
  - `list_products_components` (standalone)
  - `get_product_component_info` (standalone)
  - `search_products_catalog` (uses `--data-dir` / `OPSCARDS_DATA_DIR`)
  - `get_product_details` (uses `--data-dir` / `OPSCARDS_DATA_DIR`)
  - `get_product_executive_metrics` (uses `--data-dir` / `OPSCARDS_DATA_DIR`)
- **Navigation scope (`--scope navigation`):**
  - `list_navigation_components` (optionally filter by tag)
  - `get_navigation_component_info` (get component summary and import usage)
  - `search_navigation_components` (search all six Navigation components)
  - `get_module_overview` (Navigation module metadata and component registry)
  - `list_feature_modules` and `list_all_mcp_servers` (shared discovery tools)
- **Entire OpsCards scope (`--scope all`):** includes all Products tools plus:
  - All Navigation component registry tools
  - `list_feature_modules` (standalone)
  - `list_all_mcp_servers` (standalone)
