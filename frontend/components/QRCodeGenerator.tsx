"use client";

import { useState } from "react";
import QRCode from "react-qr-code";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PatientQRResponse } from "@/app/api";
import { toast } from "sonner";

interface QRCodeGeneratorProps {
  patientId: number;
  patientName: string;
  onQRGenerated: (qrData: PatientQRResponse) => void;
}

export default function QRCodeGenerator({ patientId, patientName, onQRGenerated }: QRCodeGeneratorProps) {
  const [qrData, setQrData] = useState<PatientQRResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleGenerateQR = async () => {
    setIsGenerating(true);
    try {
      const baseUrl = window.location.origin;
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/patient/${patientId}/qrcode?base_url=${baseUrl}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to generate QR code');
      }

      const data: PatientQRResponse = await response.json();
      setQrData(data);
      setShowQR(true);
      onQRGenerated(data);
      toast.success('QR code generated successfully!');
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate QR code');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintQR = () => {
    if (!qrData) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code for ${patientName}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              padding: 20px;
              margin: 0;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .qr-container {
              border: 2px dashed #ccc;
              padding: 20px;
              margin: 20px 0;
            }
            .info {
              background-color: #f5f5f5;
              padding: 15px;
              border-radius: 5px;
              margin-top: 20px;
            }
            @media print {
              button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Mood & Pain Tracker</h1>
            <h2>Patient QR Code</h2>
          </div>

          <div class="info">
            <p><strong>Patient Name:</strong> ${patientName}</p>
            <p><strong>Patient ID:</strong> ${patientId}</p>
            <p><strong>Generated:</strong> ${qrData.generated_at}</p>
            <p><strong>Expires:</strong> ${qrData.expires_at}</p>
          </div>

          <div class="qr-container">
            <div id="qr-code"></div>
          </div>

          <div class="info">
            <h3>Instructions:</h3>
            <ol>
              <li>Place this QR code in the patient's room</li>
              <li>Patient can scan with mobile device</li>
              <li>They will be taken to the mood and pain tracker</li>
              <li>No login required - QR code provides access</li>
            </ol>
          </div>

          <script src="https://unpkg.com/qrcode.js@1.0.0/qrcode.min.js"></script>
          <script>
            new QRCode(document.getElementById("qr-code"), {
              text: "${qrData.qr_url}",
              width: 200,
              height: 200,
            });
          </script>

          <button onclick="window.print()" style="margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
            Print QR Code
          </button>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  const handleDownloadQR = () => {
    if (!qrData) return;

    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);

      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_Code_${patientName.replace(/\s+/g, '_')}_${patientId}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="space-y-4">
      {!showQR ? (
        <Button
          onClick={handleGenerateQR}
          disabled={isGenerating}
          className="w-full"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Generating QR Code...
            </>
          ) : (
            'Generate QR Code'
          )}
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-center">QR Code for {patientName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {qrData && (
              <>
                <div className="flex justify-center">
                  <div className="p-4 bg-white border-2 border-gray-300 rounded-lg">
                    <QRCode
                      id="qr-code-svg"
                      value={qrData.qr_url}
                      size={200}
                      level="H"
                    />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    <strong>Patient:</strong> {patientName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Room:</strong> {/* Add room info if available */}
                  </p>
                  <p className="text-xs text-gray-500">
                    Generated: {new Date(qrData.generated_at).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    Expires: {new Date(qrData.expires_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handlePrintQR}
                    variant="outline"
                    className="flex-1"
                  >
                    Print
                  </Button>
                  <Button
                    onClick={handleDownloadQR}
                    variant="outline"
                    className="flex-1"
                  >
                    Download
                  </Button>
                  <Button
                    onClick={() => setShowQR(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Close
                  </Button>
                </div>

                <div className="text-xs text-gray-500 bg-yellow-50 p-2 rounded">
                  <strong>Instructions:</strong> Place this QR code in the patient's room.
                  Patients can scan it with their mobile device to access the mood and pain tracker.
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}