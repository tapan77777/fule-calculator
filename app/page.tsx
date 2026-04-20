"use client";

import { useState, useEffect } from "react";
import SummaryCard, { type Results } from "@/components/SummaryCard";

interface FormValues {
  pickupKm: string;
  returnKm: string;
  mileage: string;
  petrolPrice: string;
  carName: string;
}

interface FormErrors {
  pickupKm?: string;
  returnKm?: string;
  mileage?: string;
  petrolPrice?: string;
}

const EMPTY: FormValues = {
  pickupKm: "",
  returnKm: "",
  mileage: "",
  petrolPrice: "",
  carName: "",
};

function generateTripId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function formatDateTime(): string {
  return new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Home() {
  const [form, setForm] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [results, setResults] = useState<Results | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function validate(): boolean {
    const errs: FormErrors = {};
    const pickup = parseFloat(form.pickupKm);
    const ret = parseFloat(form.returnKm);
    const mileage = parseFloat(form.mileage);
    const price = parseFloat(form.petrolPrice);

    if (!form.pickupKm || isNaN(pickup) || pickup < 0)
      errs.pickupKm = "Enter a valid pickup odometer reading.";
    if (!form.returnKm || isNaN(ret) || ret < 0)
      errs.returnKm = "Enter a valid return odometer reading.";
    else if (!isNaN(pickup) && ret <= pickup)
      errs.returnKm = "Return km must be greater than pickup km.";
    if (!form.mileage || isNaN(mileage) || mileage <= 0)
      errs.mileage = "Enter a valid mileage (km/litre).";
    if (!form.petrolPrice || isNaN(price) || price <= 0)
      errs.petrolPrice = "Enter a valid petrol price.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function calculate() {
    if (!validate()) return;

    const pickup = parseFloat(form.pickupKm);
    const ret = parseFloat(form.returnKm);
    const mileage = parseFloat(form.mileage);
    const price = parseFloat(form.petrolPrice);

    const distance = ret - pickup;
    const fuelUsed = distance / mileage;
    const fuelToFill = fuelUsed;
    const totalCost = fuelToFill * price;

    setResults({
      distance,
      fuelUsed,
      fuelToFill,
      totalCost,
      pickupKm: pickup,
      returnKm: ret,
      mileage,
      petrolPrice: price,
      carName: form.carName.trim(),
      tripId: generateTripId(),
      dateTime: formatDateTime(),
    });

    setTimeout(() => {
      document.getElementById("summary-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 pt-8 pb-10">
      <div className="mx-auto max-w-md">
        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl shadow-md">
            ⛽
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Trip Fuel Assistant
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Proof-to-owner fuel calculator
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
            Trip Details
          </h2>
          <div className="space-y-4">
            <Field
              label="Pickup Odometer"
              name="pickupKm"
              value={form.pickupKm}
              onChange={handleChange}
              error={errors.pickupKm}
              placeholder="e.g. 12000"
              unit="km"
              required
            />
            <Field
              label="Return Odometer"
              name="returnKm"
              value={form.returnKm}
              onChange={handleChange}
              error={errors.returnKm}
              placeholder="e.g. 12350"
              unit="km"
              required
            />
            <Field
              label="Mileage"
              name="mileage"
              value={form.mileage}
              onChange={handleChange}
              error={errors.mileage}
              placeholder="e.g. 15"
              unit="km/L"
              required
            />
            <Field
              label="Petrol Price"
              name="petrolPrice"
              value={form.petrolPrice}
              onChange={handleChange}
              error={errors.petrolPrice}
              placeholder="e.g. 102"
              unit="₹/L"
              required
            />
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Car Name / Number
                </label>
                <span className="text-xs text-gray-400">Optional</span>
              </div>
              <input
                type="text"
                name="carName"
                value={form.carName}
                onChange={handleChange}
                placeholder="e.g. MH-12 AB 1234"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <button
            onClick={calculate}
            className="mt-6 w-full rounded-xl bg-blue-600 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 active:bg-blue-800"
          >
            Calculate Fuel Cost
          </button>
        </div>

        {/* Summary */}
        {results && (
          <div id="summary-card" className="mt-6 pb-28">
            <SummaryCard results={results} />
          </div>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  unit,
  required,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  placeholder?: string;
  unit?: string;
  required?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        {unit && <span className="text-xs text-gray-400">{unit}</span>}
      </div>
      <input
        type="number"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min="0"
        className={[
          "w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400",
          "focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-colors",
          error ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50",
        ].join(" ")}
      />
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
