"use client";

import { useRef } from "react";

export interface Results {
  distance: number;
  fuelUsed: number;
  fuelToFill: number;
  totalCost: number;
  pickupKm: number;
  returnKm: number;
  mileage: number;
  petrolPrice: number;
  carName: string;
  tripId: string;
  dateTime: string;
}

export default function SummaryCard({ results }: { results: Results }) {
  const cardRef = useRef<HTMLDivElement>(null);

  async function handleDownload() {
    if (!cardRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(cardRef.current, {
      scale: 2.5,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    const link = document.createElement("a");
    link.download = `trip-fuel-${results.tripId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  const whatsappText = [
    "Trip Fuel Summary",
    ...(results.carName ? [`Car: ${results.carName}`] : []),
    `Trip ID: ${results.tripId}`,
    `Date: ${results.dateTime}`,
    "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500",
    `Pickup Odometer : ${fmt(results.pickupKm)} km`,
    `Return Odometer : ${fmt(results.returnKm)} km`,
    `Distance        : ${results.distance.toFixed(1)} km`,
    `Fuel Used       : ${results.fuelUsed.toFixed(2)} L`,
    `Fuel to Fill    : ${results.fuelToFill.toFixed(2)} L`,
    `Petrol Price    : Rs.${results.petrolPrice.toFixed(2)}/L`,
    "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500",
    `Total Cost      : Rs.${fmt(results.totalCost)}`,
    "",
    "Powered by Trip Fuel Assistant",
  ].join("\n");

  function handleWhatsApp() {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(whatsappText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function handleDownloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    const lm = 20;
    const rm = 190;
    let y = 0;

    const divider = () => {
      doc.setDrawColor(229, 231, 235);
      doc.setLineWidth(0.3);
      doc.line(lm, y, rm, y);
      y += 7;
    };

    const sectionLabel = (text: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(156, 163, 175);
      doc.text(text, lm, y);
      y += 6;
    };

    const dataRow = (label: string, value: string, bold = false) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(10);
      doc.setTextColor(bold ? 17 : 75, bold ? 24 : 85, bold ? 39 : 99);
      doc.text(label, lm, y);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(17, 24, 39);
      doc.text(value, rm, y, { align: "right" });
      y += 8;
    };

    // Blue accent bar
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 6, "F");
    y = 18;

    // Title row
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(17, 24, 39);
    doc.text("TRIP FUEL SUMMARY", lm, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(37, 99, 235);
    doc.text("OFFICIAL RECORD", rm, y, { align: "right" });
    y += 3;

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(0.6);
    doc.line(lm, y, rm, y);
    y += 9;

    // Meta row: Trip ID | Date | Vehicle
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(156, 163, 175);
    doc.text("TRIP ID", lm, y);
    doc.text("DATE & TIME", lm + 55, y);
    if (results.carName) doc.text("VEHICLE", lm + 120, y);
    y += 5;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    doc.text(`#${results.tripId}`, lm, y);
    doc.setFont("helvetica", "normal");
    doc.text(results.dateTime, lm + 55, y);
    if (results.carName) doc.text(results.carName, lm + 120, y);
    y += 10;

    divider();

    sectionLabel("ODOMETER READINGS");
    dataRow("Pickup Reading", `${fmt(results.pickupKm)} km`);
    dataRow("Return Reading", `${fmt(results.returnKm)} km`);
    y += 2;
    divider();

    sectionLabel("FUEL CALCULATION");
    dataRow("Distance Travelled", `${results.distance.toFixed(1)} km`, true);
    dataRow("Fuel Used", `${results.fuelUsed.toFixed(2)} L`, true);
    dataRow("Fuel to Fill", `${results.fuelToFill.toFixed(2)} L`, true);
    dataRow("Petrol Price", `Rs.${results.petrolPrice.toFixed(2)}/L`);
    y += 2;
    divider();

    // Total box
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(lm, y, rm - lm, 14, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text("TOTAL COST", lm + 5, y + 9);
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text(`Rs.${fmt(results.totalCost)}`, rm - 5, y + 9, { align: "right" });
    y += 22;

    // Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(
      `Generated by Trip Fuel Assistant  \u00B7  Trip #${results.tripId}`,
      105,
      y,
      { align: "center" }
    );

    doc.save(`trip-fuel-${results.tripId}.pdf`);
  }

  return (
    <>
      {/* Document card */}
      <div
        ref={cardRef}
        className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-200"
      >
        {/* Accent bar */}
        <div className="h-1.5 w-full bg-blue-600" />

        {/* Header */}
        <div className="px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-600">
                Official Record
              </p>
              <h2 className="mt-0.5 text-xl font-bold text-gray-900">
                Trip Fuel Summary
              </h2>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Trip ID
              </p>
              <p className="font-mono text-base font-bold text-gray-800">
                #{results.tripId}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Date & Time
              </p>
              <p className="text-xs font-medium text-gray-700">{results.dateTime}</p>
            </div>
            {results.carName && (
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                  Vehicle
                </p>
                <p className="text-xs font-medium text-gray-700">{results.carName}</p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Odometer section */}
        <div className="px-6 py-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            Odometer Readings
          </p>
          <div className="space-y-2.5">
            <DocRow label="Pickup Reading" value={`${fmt(results.pickupKm)} km`} />
            <DocRow label="Return Reading" value={`${fmt(results.returnKm)} km`} />
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Calculation section */}
        <div className="px-6 py-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            Fuel Calculation
          </p>
          <div className="space-y-2.5">
            <DocRow
              label="Distance Travelled"
              value={`${results.distance.toFixed(1)} km`}
              accent
            />
            <DocRow
              label="Fuel Used"
              value={`${results.fuelUsed.toFixed(2)} L`}
              accent
            />
            <DocRow
              label="Fuel to Fill"
              value={`${results.fuelToFill.toFixed(2)} L`}
              accent
            />
            <DocRow
              label="Petrol Price"
              value={`₹${results.petrolPrice.toFixed(2)} / L`}
            />
          </div>
        </div>

        <div className="border-t border-gray-100" />

        {/* Total */}
        <div className="px-6 py-5">
          <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3.5 ring-1 ring-blue-100">
            <span className="text-sm font-bold text-gray-900">Total Cost</span>
            <span className="text-2xl font-extrabold text-blue-600">
              ₹{fmt(results.totalCost)}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 bg-gray-50 px-6 py-3">
          <p className="text-center text-[10px] font-medium text-gray-400">
            Generated by Trip Fuel Assistant · Trip #{results.tripId}
          </p>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white px-4 py-3 shadow-xl">
        <div className="mx-auto max-w-md space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800 active:scale-95"
            >
              <DownloadIcon />
              Download PNG
            </button>
            <button
              onClick={handleDownloadPdf}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 active:scale-95"
            >
              <PdfIcon />
              Download PDF
            </button>
          </div>
          <button
            onClick={handleWhatsApp}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-green-600 active:scale-95"
          >
            <WhatsAppIcon />
            Share on WhatsApp
          </button>
        </div>
      </div>
    </>
  );
}

function DocRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-sm ${accent ? "text-gray-700" : "text-gray-500"}`}>
        {label}
      </span>
      <span
        className={`text-sm ${accent ? "font-semibold text-gray-900" : "text-gray-600"}`}
      >
        {value}
      </span>
    </div>
  );
}

function fmt(n: number): string {
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
