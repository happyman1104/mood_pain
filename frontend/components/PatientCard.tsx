"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Patient, PatientQRResponse } from "@/app/api";
import QRCodeGenerator from "@/components/QRCodeGenerator";
import { MoreHorizontal, QrCode, Users, Calendar, MapPin } from "lucide-react";

export default function PatientCard({ patient }: { patient: Patient }) {
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState<PatientQRResponse | null>(null);

  const handleQRGenerated = (data: PatientQRResponse) => {
    setQrData(data);
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl text-gray-800 mb-1">
              {patient.name || "Unknown Patient"}
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>Age: {patient.age ?? "-"}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>Room: {patient.room ?? "-"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQR(!showQR)}
              className="text-blue-600 hover:text-blue-700"
            >
              <QrCode className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="h-3 w-3" />
          <span>
            Added: {new Date(patient.created_at).toLocaleDateString()}
          </span>
        </div>

        {patient.qr_token && (
          <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
            ✓ QR Code Available
          </div>
        )}

        {showQR && (
          <div className="border-t pt-4">
            <QRCodeGenerator
              patientId={patient.id}
              patientName={patient.name}
              onQRGenerated={handleQRGenerated}
            />
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1">
            View Details
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            View Entries
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}