import JSZip from "jszip";

export interface DemoRepositorySpec {
  id: string;
  name: string;
  tagline: string;
  stackLabel: string;
  highlights: string[];
  files: Record<string, string>;
}

export const DEMO_REPOSITORIES: DemoRepositorySpec[] = [
  {
    id: "pulse-commerce-web",
    name: "pulse-commerce-web",
    tagline:
      "Modular React + TypeScript storefront demonstrating path aliases, barrel exports, custom hooks, a 3-file circular dependency loop, orphan detection, and test mapping.",
    stackLabel: "TypeScript / TSX (16 files)",
    highlights: [
      "tsconfig @/* alias resolution",
      "3-module circular dependency loop",
      "JSX component & custom hook edges",
      "1 unresolved import diagnostic",
    ],
    files: {
      "tsconfig.json": `{
  // Workspace TypeScript configuration
  "compilerOptions": {
    "target": "ES2022",
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
`,
      "src/styles/tokens.css": `:root {
  --surface-primary: #11171b;
  --accent-teal: #35c6b0;
}
`,
      "src/main.tsx": `import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles/tokens.css";

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
`,
      "src/App.tsx": `import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TopNav } from "@/components/layout/TopNav";
import { CatalogPage } from "./pages/CatalogPage";
import { CheckoutPage } from "./pages/CheckoutPage";

const AdminAuditPage = lazy(() => import("./pages/AdminAuditPage"));

export function App() {
  return (
    <BrowserRouter>
      <TopNav />
      <Suspense fallback={<div>Loading view...</div>}>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/admin/audit" element={<AdminAuditPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
`,
      "src/components/ui/Button.tsx": `import React from "react";

export interface ButtonProps {
  label: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
}

export function Button({ label, onClick, variant = "primary" }: ButtonProps) {
  return (
    <button data-variant={variant} onClick={onClick}>
      {label}
    </button>
  );
}
`,
      "src/components/ui/PriceTag.tsx": `import React from "react";
import { useCurrency } from "@/hooks/useCurrency";

export function PriceTag({ cents }: { cents: number }) {
  const { formatCents } = useCurrency();
  return <span className="price">{formatCents(cents)}</span>;
}
`,
      "src/components/ui/index.ts": `export { Button } from "./Button";
export type { ButtonProps } from "./Button";
export { PriceTag } from "./PriceTag";
`,
      "src/components/layout/TopNav.tsx": `import React from "react";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/ui";

export function TopNav() {
  const { itemCount, clearCart } = useCart();
  return (
    <header>
      <span>Items in cart: {itemCount}</span>
      <Button label="Reset Cart" variant="ghost" onClick={clearCart} />
    </header>
  );
}
`,
      "src/hooks/useCurrency.ts": `import { useState } from "react";

export function useCurrency(defaultCode = "USD") {
  const [currency] = useState(defaultCode);
  const formatCents = (cents: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
  return { currency, formatCents };
}
`,
      "src/hooks/useCart.ts": `import { useState } from "react";
import { computeCartTotals, type CartLine } from "@/services/cartEngine";

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const totals = computeCartTotals(lines, "SAVE10");
  const clearCart = () => setLines([]);

  return {
    lines,
    totals,
    itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
    clearCart,
  };
}
`,
      "src/pages/CatalogPage.tsx": `import React from "react";
import { Button, PriceTag } from "@/components/ui";
import { fetchCatalogItems } from "@/services/catalogApi";

export function CatalogPage() {
  const products = fetchCatalogItems();
  return (
    <section>
      {products.map((item) => (
        <article key={item.sku}>
          <h3>{item.title}</h3>
          <PriceTag cents={item.priceCents} />
          <Button label="Add to Bag" />
        </article>
      ))}
    </section>
  );
}
`,
      "src/pages/CheckoutPage.tsx": `import React from "react";
import { useCart } from "@/hooks/useCart";
import { Button, PriceTag } from "@/components/ui";
import { trackCheckoutStep } from "./missingTelemetry";

export function CheckoutPage() {
  const { totals } = useCart();
  trackCheckoutStep("view-checkout");

  return (
    <section>
      <h2>Order Summary</h2>
      <PriceTag cents={totals.grandTotalCents} />
      <Button label="Place Order" />
    </section>
  );
}
`,
      "src/pages/AdminAuditPage.tsx": `import React from "react";
import { fetchCatalogItems } from "@/services/catalogApi";

export default function AdminAuditPage() {
  const rows = fetchCatalogItems();
  return <div>Catalog SKU count: {rows.length}</div>;
}
`,
      "src/services/catalogApi.ts": `export interface ProductItem {
  sku: string;
  title: string;
  priceCents: number;
}

export function fetchCatalogItems(): ProductItem[] {
  return [
    { sku: "MECH-KB-01", title: "Tactile Developer Keyboard", priceCents: 14900 },
    { sku: "USB-DOCK-02", title: "Thunderbolt Desk Hub", priceCents: 18900 },
  ];
}
`,
      // Intentional 3-way circular dependency: cartEngine -> discountRules -> taxCalculator -> cartEngine
      "src/services/cartEngine.ts": `import { evaluatePromoDiscount } from "./discountRules";

export interface CartLine {
  sku: string;
  unitCents: number;
  qty: number;
}

export function normalizeSubtotal(lines: CartLine[]): number {
  return lines.reduce((acc, item) => acc + item.unitCents * item.qty, 0);
}

export function computeCartTotals(lines: CartLine[], promoCode?: string) {
  const subtotalCents = normalizeSubtotal(lines);
  const netAfterPromo = evaluatePromoDiscount(lines, promoCode);
  return {
    subtotalCents,
    grandTotalCents: netAfterPromo,
  };
}
`,
      "src/services/discountRules.ts": `import type { CartLine } from "./cartEngine";
import { estimateRegionalTax } from "./taxCalculator";

export function evaluatePromoDiscount(lines: CartLine[], promoCode?: string): number {
  const baseWithTax = estimateRegionalTax(lines, "US-CA");
  if (promoCode === "SAVE10") {
    return Math.round(baseWithTax * 0.9);
  }
  return baseWithTax;
}
`,
      "src/services/taxCalculator.ts": `import { normalizeSubtotal, type CartLine } from "./cartEngine";

export function estimateRegionalTax(lines: CartLine[], regionCode: string): number {
  const subtotal = normalizeSubtotal(lines);
  const rate = regionCode === "US-CA" ? 0.0825 : 0.05;
  return Math.round(subtotal * (1 + rate));
}
`,
      "src/services/cartEngine.test.ts": `import { describe, expect, it } from "vitest";
import { computeCartTotals } from "./cartEngine";

describe("cartEngine", () => {
  it("applies regional tax and promo discount", () => {
    const res = computeCartTotals([{ sku: "A", unitCents: 1000, qty: 2 }], "SAVE10");
    expect(res.subtotalCents).toBe(2000);
  });
});
`,
      // Orphan static candidate (never imported anywhere)
      "src/utils/legacyFormatter.ts": `export function formatLegacyOrderCode(numericId: number): string {
  return "ORD-" + String(numericId).padStart(6, "0");
}
`,
    },
  },
  {
    id: "telemetry-polyglot-suite",
    name: "telemetry-polyglot-suite",
    tagline:
      "Polyglot repository pairing a React TypeScript dashboard frontend with a Python FastAPI streaming service and pytest suite.",
    stackLabel: "TypeScript + Python (10 files)",
    highlights: [
      "Polyglot TS/TSX + Python static adapters",
      "Python relative & package imports",
      "Frontend + Backend module clusters",
      "Pytest test candidate mapping",
    ],
    files: {
      "frontend/src/main.tsx": `import React from "react";
import ReactDOM from "react-dom/client";
import { DashboardApp } from "./DashboardApp";

ReactDOM.createRoot(document.getElementById("app")!).render(<DashboardApp />);
`,
      "frontend/src/DashboardApp.tsx": `import React from "react";
import { useLatencyStream } from "./hooks/useLatencyStream";
import { SeriesChart } from "./components/SeriesChart";

export function DashboardApp() {
  const { points, status } = useLatencyStream("/api/v1/metrics");
  return (
    <main>
      <h1>Service Telemetry ({status})</h1>
      <SeriesChart points={points} />
    </main>
  );
}
`,
      "frontend/src/hooks/useLatencyStream.ts": `import { useEffect, useState } from "react";
import { fetchMetricsSnapshot, type MetricPoint } from "../api/metricsClient";

export function useLatencyStream(endpoint: string) {
  const [points, setPoints] = useState<MetricPoint[]>([]);
  useEffect(() => {
    fetchMetricsSnapshot(endpoint).then(setPoints);
  }, [endpoint]);
  return { points, status: "connected" };
}
`,
      "frontend/src/api/metricsClient.ts": `export interface MetricPoint {
  ts: number;
  p95Ms: number;
}

export async function fetchMetricsSnapshot(url: string): Promise<MetricPoint[]> {
  const res = await fetch(url);
  return res.json();
}
`,
      "frontend/src/components/SeriesChart.tsx": `import React from "react";
import type { MetricPoint } from "../api/metricsClient";

export function SeriesChart({ points }: { points: MetricPoint[] }) {
  return <svg data-count={points.length} />;
}
`,
      "backend/app/__init__.py": `from .main import create_app
`,
      "backend/app/main.py": `from fastapi import FastAPI
from .routers import metrics_router

def create_app() -> FastAPI:
    app = FastAPI(title="Telemetry Collector")
    app.include_router(metrics_router.router)
    return app
`,
      "backend/app/routers/metrics_router.py": `from fastapi import APIRouter
from ..services.aggregator import compute_rolling_percentiles
from ..models.metric_schema import MetricWindow

router = APIRouter()

def get_window_summary(samples: list[float]) -> MetricWindow:
    p95 = compute_rolling_percentiles(samples)
    return MetricWindow(sample_count=len(samples), p95_ms=p95)
`,
      "backend/app/services/aggregator.py": `import math
from ..models.metric_schema import clamp_latency

def compute_rolling_percentiles(values: list[float]) -> float:
    if not values:
        return 0.0
    ordered = sorted(clamp_latency(v) for v in values)
    idx = min(len(ordered) - 1, math.floor(len(ordered) * 0.95))
    return ordered[idx]
`,
      "backend/app/models/metric_schema.py": `from dataclasses import dataclass

@dataclass
class MetricWindow:
    sample_count: int
    p95_ms: float

def clamp_latency(raw_ms: float) -> float:
    return max(0.0, raw_ms)
`,
      "backend/tests/test_aggregator.py": `from backend.app.services.aggregator import compute_rolling_percentiles

def test_percentiles_sorted():
    result = compute_rolling_percentiles([12.0, 18.5, 42.0, 95.0])
    assert result >= 42.0
`,
    },
  },
];

export async function buildDemoRepositoryZip(demoId: string): Promise<{
  spec: DemoRepositorySpec;
  zipBlob: Blob;
}> {
  const spec = DEMO_REPOSITORIES.find((d) => d.id === demoId) ?? DEMO_REPOSITORIES[0];
  const zip = new JSZip();

  // Include a synthetic node_modules file so users can see exclusion rules actively filtering generated directories
  zip.file(`${spec.name}/node_modules/react/index.js`, "module.exports = {};");
  zip.file(`${spec.name}/dist/bundle.js`, "// prebuilt bundle ignored by default");

  for (const [relPath, source] of Object.entries(spec.files)) {
    zip.file(`${spec.name}/${relPath}`, source);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  return { spec, zipBlob };
}
