"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function UniversalQRCode() {
  const { user, accessToken } = useAuth();
  const [qrData, setQrData] = useState<any>(null);
  const [qrImage, setQrImage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUniversalQR();
  }, []);

  const fetchUniversalQR = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Use fixed universal token
      const universalToken = "UNIVERSAL_PATIENT_ACCESS_2024";
      const qrUrl = `${window.location.origin}/patient/${universalToken}`;

      setQrData({ token: universalToken });

      // Generate QR code image client-side
      const qrDataUrl = await QRCode.toDataURL(qrUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      setQrImage(qrDataUrl);

    } catch (err) {
      console.error('Error generating universal QR:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate QR code');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrImage) return;

    const link = document.createElement('a');
    link.href = qrImage;
    link.download = 'universal-qr-code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printQR = () => {
    if (!qrImage) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Universal QR Code - Mood & Pain Tracker</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 20px;
                margin: 0;
              }
              .qr-container {
                max-width: 400px;
                margin: 0 auto;
              }
              h1 {
                color: #333;
                margin-bottom: 10px;
              }
              .description {
                color: #666;
                margin-bottom: 20px;
              }
              img {
                max-width: 100%;
                height: auto;
              }
              .instructions {
                background: #f5f5f5;
                padding: 15px;
                border-radius: 8px;
                margin-top: 20px;
                text-align: left;
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <h1>Mood & Pain Tracker</h1>
              <p class="description">Scan this QR code with your mobile device</p>
              <img src="${qrImage}" alt="Universal QR Code" />
              <div class="instructions">
                <strong>Petunjuk:</strong><br>
                1. Buka kamera di smartphone Anda<br>
                2. Arahkan ke QR code ini<br>
                3. Klik link yang muncul<br>
                4. Isi data mood dan pain level Anda
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Loading QR Code...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-red-600">Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchUniversalQR} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          Universal QR Code
        </CardTitle>
        <CardDescription>
          Satu QR code untuk semua pasien baru
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {qrImage && (
          <div className="flex justify-center">
            <img
              src={qrImage}
              alt="Universal QR Code"
              className="border-2 border-gray-200 rounded-lg shadow-md"
            />
          </div>
        )}

        <div className="text-sm text-gray-600 space-y-2">
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <p className="font-medium text-blue-800 mb-1">🎯 Cara Penggunaan:</p>
            <ul className="text-blue-700 space-y-1 text-xs">
              <li>• Scan QR code ini dengan smartphone</li>
              <li>• Pasien baru bisa langsung input data</li>
              <li>• Tidak perlu login atau registrasi</li>
              <li>• Cocok untuk pasien yang pertama kali</li>
            </ul>
          </div>
          {qrData && (
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <p className="font-medium text-gray-800 mb-1">ℹ️ Informasi:</p>
              <p className="text-gray-700 text-xs">
                Token: <span className="font-mono bg-white px-2 py-1 rounded">{qrData.token}</span>
              </p>
              <p className="text-gray-700 text-xs mt-1">
                URL: <span className="font-mono bg-white px-2 py-1 rounded text-xs">{window.location.origin}/patient/{qrData.token}</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4">
          <Button onClick={downloadQR} variant="outline" className="flex-1">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </Button>
          <Button onClick={printQR} className="flex-1">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm2-4V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </Button>
        </div>

        <div className="text-center pt-4">
          <Button
            onClick={fetchUniversalQR}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            Refresh QR Code
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}