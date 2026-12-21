'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Car, Plus, Trash2, XCircle } from 'lucide-react';
import { vehicleFormSchema, type VehicleFormInput } from '@/schemas/customer.schema';
import { DemoContentBanner, EmptyState } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { garageFetch } from '@/lib/garage-api';

interface VehicleRecord extends VehicleFormInput {
  id: string;
  imageUrl?: string | null;
}

export function VehiclesClient() {
  const [vehicles, setVehicles] = React.useState<VehicleRecord[]>([]);
  const [isLive, setIsLive] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [showForm, setShowForm] = React.useState(false);
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});
  const [photoDataUrl, setPhotoDataUrl] = React.useState<string | null>(null);
  const photoInputRef = React.useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset } = useForm<VehicleFormInput>({
    defaultValues: {
      registrationNumber: '',
      make: '',
      model: '',
      year: 2023,
      fuelType: 'PETROL',
      odometerKm: undefined,
    },
  });

  React.useEffect(() => {
    let active = true;
    garageFetch<VehicleRecord[] | { data: VehicleRecord[] }>('/vehicles')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setVehicles(list);
        setIsLive(true);
        setApiError(null);
      })
      .catch((err) => {
        if (!active) return;
        setApiError(err instanceof Error ? err.message : 'Unable to load vehicles from backend.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function onAddVehicle(raw: VehicleFormInput) {
    const parsed = vehicleFormSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setFormErrors(next);
      return;
    }

    setFormErrors({});
    setApiError(null);
    try {
      const res = await garageFetch<VehicleRecord | { data: VehicleRecord }>('/vehicles', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      const created = res && typeof res === 'object' && 'data' in res ? res.data : (res as VehicleRecord);
      let finalVehicle = created;
      if (photoDataUrl && created?.id) {
        try {
          const uploadRes = await garageFetch<{
            data?: { imageUrl?: string };
            imageUrl?: string;
          }>(`/vehicles/${created.id}/photo`, {
            method: 'POST',
            body: JSON.stringify({ dataUrl: photoDataUrl }),
          });
          const url = uploadRes?.data?.imageUrl ?? uploadRes?.imageUrl;
          if (url) finalVehicle = { ...created, imageUrl: url };
        } catch (uploadErr) {
          setApiError(
            uploadErr instanceof Error
              ? `Vehicle saved, but photo upload failed: ${uploadErr.message}`
              : 'Vehicle saved, but photo upload failed.',
          );
        }
      }
      setVehicles((prev) => [finalVehicle, ...prev]);
      setPhotoDataUrl(null);
      if (photoInputRef.current) photoInputRef.current.value = '';
      setIsLive(true);
      reset();
      setShowForm(false);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to save vehicle.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Customer Garage
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            My Vehicles
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Register vehicles to book service slots and keep inspection history linked per vehicle.
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          <Plus className="h-4 w-4" />
          {showForm ? 'Close Form' : 'Add Vehicle'}
        </Button>
      </div>

      {!isLive && (
        <DemoContentBanner text="Sign in with Neon Auth to load and save vehicles to Neon Postgres." />
      )}

      {apiError && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Register a vehicle</CardTitle>
            <CardDescription>Validated with Zod matching the NestJS backend schema.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onAddVehicle)} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Registration Plate</label>
                <Input placeholder="MH 12 AB 1234" {...register('registrationNumber')} className="font-mono uppercase" />
                {formErrors.registrationNumber && (
                  <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.registrationNumber}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Make</label>
                <Input placeholder="Toyota" {...register('make')} />
                {formErrors.make && <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.make}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Model</label>
                <Input placeholder="Hyryder" {...register('model')} />
                {formErrors.model && <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.model}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Year</label>
                <Input type="number" {...register('year')} className="tabular-nums" />
                {formErrors.year && <p className="mt-1 text-xs text-status-urgent-fg">{formErrors.year}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Fuel Type</label>
                <Select {...register('fuelType')}>
                  <option value="PETROL">Petrol</option>
                  <option value="DIESEL">Diesel</option>
                  <option value="CNG">CNG</option>
                  <option value="ELECTRIC">Electric</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="OTHER">Other</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Odometer (km, optional)</label>
                <Input type="number" placeholder="25000" {...register('odometerKm')} className="tabular-nums" />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold">
                  Vehicle Photo (optional · stored on Cloudinary)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
                        setApiError('Select a PNG, JPEG, or WebP image under 5 MB.');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') setPhotoDataUrl(reader.result);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <Camera className="h-4 w-4" />
                    {photoDataUrl ? 'Change Photo' : 'Upload Vehicle Photo'}
                  </Button>
                  {photoDataUrl && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoDataUrl}
                        alt="Vehicle preview"
                        className="h-12 w-20 rounded-lg border border-border object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoDataUrl(null);
                          if (photoInputRef.current) photoInputRef.current.value = '';
                        }}
                        className="text-xs font-medium text-status-urgent-fg hover:underline"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
                <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Vehicle
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {vehicles.length === 0 ? (
        <EmptyState
          title="No vehicles saved yet"
          description="Add your first vehicle to start booking service slots."
          actionLabel="Add Vehicle"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id}>
              <CardHeader className="flex-row items-start justify-between space-y-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-subtle text-accent">
                    <Car className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      {vehicle.make} {vehicle.model}
                    </CardTitle>
                    <p className="font-mono text-xs text-foreground-muted">
                      {vehicle.registrationNumber}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${vehicle.registrationNumber}`}
                  onClick={async () => {
                    try {
                      await garageFetch(`/vehicles/${vehicle.id}`, { method: 'DELETE' });
                      setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id));
                    } catch (err) {
                      setApiError(err instanceof Error ? err.message : 'Unable to remove vehicle.');
                    }
                  }}
                  className="rounded-lg p-1.5 text-foreground-muted hover:bg-status-urgent-bg hover:text-status-urgent-fg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="neutral" className="tabular-nums">
                  {vehicle.year}
                </Badge>
                <Badge variant="accent">{vehicle.fuelType}</Badge>
                {vehicle.odometerKm !== undefined && (
                  <Badge variant="neutral" className="font-mono tabular-nums">
                    {vehicle.odometerKm.toLocaleString()} km
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
