'use client';

import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface LineItem {
  id: string;
  itemType: 'PART' | 'LABOR' | 'CONSUMABLE' | 'DISCOUNT';
  description: string;
  quantity: number;
  unitPrice: number;
  taxRatePct: number;
}

export function EstimateBuilderClient() {
  const [version, setVersion] = React.useState(1);
  const [items, setItems] = React.useState<LineItem[]>([
    { id: 'l-1', itemType: 'PART', description: 'Front Brake Pad Set', quantity: 1, unitPrice: 3200, taxRatePct: 18 },
    { id: 'l-2', itemType: 'LABOR', description: 'Brake Service & Fluid Bleed', quantity: 1, unitPrice: 1200, taxRatePct: 18 },
  ]);
  const [history, setHistory] = React.useState<Array<{ version: number; status: string; total: number }>>([]);

  const totals = React.useMemo(() => {
    let subtotal = 0;
    let discountTotal = 0;
    let taxTotal = 0;
    for (const item of items) {
      const base = Math.round(item.quantity * item.unitPrice * 100) / 100;
      if (item.itemType === 'DISCOUNT') {
        discountTotal += Math.abs(base);
      } else {
        subtotal += base;
        taxTotal += Math.round(((base * item.taxRatePct) / 100) * 100) / 100;
      }
    }
    const grandTotal = Math.max(0, Math.round((subtotal - discountTotal + taxTotal) * 100) / 100);
    return { subtotal, discountTotal, taxTotal, grandTotal };
  }, [items]);

  function sendNewVersion() {
    setHistory((prev) => [{ version, status: 'SUPERSEDED', total: totals.grandTotal }, ...prev]);
    setVersion((v) => v + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal · Advisor / Owner
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Estimate Builder & Versioning
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Mirror of server-side calculations in POST /api/v1/workshop/job-cards/:id/estimates.
          </p>
        </div>
        <Badge variant="info" className="w-fit font-mono">
          Active Draft: v{version}
        </Badge>
      </div>

      <DemoContentBanner text="All totals are always recalculated and verified server-side; client previews never control billing." />

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Line items</CardTitle>
            <CardDescription>Separated parts, labor, consumables, and taxes</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                {
                  id: `l-${Date.now()}`,
                  itemType: 'PART',
                  description: 'New line item',
                  quantity: 1,
                  unitPrice: 500,
                  taxRatePct: 18,
                },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="hidden px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground-muted sm:grid sm:grid-cols-[120px_1.5fr_80px_110px_80px_auto] sm:gap-2">
            <span>Type</span>
            <span>Description</span>
            <span>Qty</span>
            <span>Unit Price (₹)</span>
            <span>Tax %</span>
            <span className="sr-only">Actions</span>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="grid gap-2 rounded-xl border border-border bg-background p-3 sm:grid-cols-[120px_1.5fr_80px_110px_80px_auto] sm:items-center"
            >
              <Select
                value={item.itemType}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row) =>
                      row.id === item.id
                        ? { ...row, itemType: e.target.value as LineItem['itemType'] }
                        : row,
                    ),
                  )
                }
                className="h-9 text-xs font-medium"
              >
                <option value="PART">PART</option>
                <option value="LABOR">LABOR</option>
                <option value="CONSUMABLE">CONSUMABLE</option>
                <option value="DISCOUNT">DISCOUNT</option>
              </Select>
              <Input
                value={item.description}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row) =>
                      row.id === item.id ? { ...row, description: e.target.value } : row,
                    ),
                  )
                }
                className="h-9 text-xs"
              />
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row) =>
                      row.id === item.id ? { ...row, quantity: Number(e.target.value) || 0 } : row,
                    ),
                  )
                }
                className="h-9 font-mono text-xs tabular-nums"
              />
              <Input
                type="number"
                value={item.unitPrice}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row) =>
                      row.id === item.id ? { ...row, unitPrice: Number(e.target.value) || 0 } : row,
                    ),
                  )
                }
                className="h-9 font-mono text-xs tabular-nums"
              />
              <Input
                type="number"
                value={item.taxRatePct}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row) =>
                      row.id === item.id
                        ? { ...row, taxRatePct: Number(e.target.value) || 0 }
                        : row,
                    ),
                  )
                }
                className="h-9 font-mono text-xs tabular-nums"
              />
              <button
                type="button"
                aria-label="Remove item"
                onClick={() => setItems((prev) => prev.filter((row) => row.id !== item.id))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground-muted hover:bg-status-urgent-bg hover:text-status-urgent-fg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="mt-4 flex flex-col items-end gap-1 border-t border-border pt-4 font-mono text-sm tabular-nums">
            <p className="text-foreground-secondary">Subtotal: ₹{totals.subtotal.toFixed(2)}</p>
            <p className="text-foreground-secondary">Discount: -₹{totals.discountTotal.toFixed(2)}</p>
            <p className="text-foreground-secondary">Tax: ₹{totals.taxTotal.toFixed(2)}</p>
            <p className="text-base font-bold text-foreground">
              Grand Total: ₹{totals.grandTotal.toFixed(2)}
            </p>
            <Button onClick={sendNewVersion} size="sm" className="mt-3">
              Send Version v{version} (Archive Prior)
            </Button>
          </div>
        </CardContent>
      </Card>

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preserved Version History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {history.map((entry) => (
              <div
                key={entry.version}
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-2.5"
              >
                <span className="font-mono font-semibold">v{entry.version}</span>
                <Badge variant="neutral">{entry.status}</Badge>
                <span className="font-mono tabular-nums">₹{entry.total.toFixed(2)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
