import React, { Suspense } from "react";
import { MobileScannerScreen } from "@/features/scanner/components/MobileScannerScreen";

export default function ScannerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#134229] text-white flex items-center justify-center font-display font-bold text-lg">
          Iniciando Rastreador NFC...
        </div>
      }
    >
      <MobileScannerScreen />
    </Suspense>
  );
}
