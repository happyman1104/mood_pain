"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface MoodInputProps {
  value: string;
  onChange: (mood: string) => void;
  disabled?: boolean;
}

const moodOptions = [
  { id: 'very_happy', emoji: '😄', label: 'Sangat Senang', color: 'bg-green-100 border-green-300 hover:bg-green-200' },
  { id: 'happy', emoji: '😊', label: 'Senang', color: 'bg-green-50 border-green-200 hover:bg-green-100' },
  { id: 'neutral', emoji: '😐', label: 'Netral', color: 'bg-gray-50 border-gray-200 hover:bg-gray-100' },
  { id: 'sad', emoji: '😢', label: 'Sedih', color: 'bg-orange-50 border-orange-200 hover:bg-orange-100' },
  { id: 'angry', emoji: '😠', label: 'Marah', color: 'bg-red-50 border-red-200 hover:bg-red-100' },
  { id: 'very_sad', emoji: '😭', label: 'Sangat Sedih', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100' },
  { id: 'worried', emoji: '😟', label: 'Khawatir', color: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100' },
  { id: 'sick', emoji: '🤒', label: 'Sakit', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100' }
];

export default function MoodInput({ value, onChange, disabled = false }: MoodInputProps) {
  const [selectedMood, setSelectedMood] = useState(value);

  const handleMoodSelect = (moodId: string) => {
    if (disabled) return;

    setSelectedMood(moodId);
    onChange(moodId);
  };

  const selectedMoodData = moodOptions.find(mood => mood.id === selectedMood);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Bagaimana perasaan Anda saat ini? *
        </label>

        {/* Grid of mood options */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {moodOptions.map((mood) => (
            <button
              key={mood.id}
              type="button"
              onClick={() => handleMoodSelect(mood.id)}
              disabled={disabled}
              className={`
                relative p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-105
                ${selectedMood === mood.id
                  ? `${mood.color} ring-2 ring-offset-2 ring-blue-500 shadow-lg`
                  : 'bg-white border-gray-200 hover:border-gray-300'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div className="text-3xl mb-1">{mood.emoji}</div>
              <div className="text-xs font-medium text-gray-700">{mood.label}</div>

              {selectedMood === mood.id && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Selected mood detail */}
        {selectedMoodData && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="text-4xl">{selectedMoodData.emoji}</div>
              <div>
                <h3 className="font-semibold text-gray-800">{selectedMoodData.label}</h3>
                <p className="text-sm text-gray-600">Pilihan Anda: {selectedMoodData.label}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <input
        type="hidden"
        name="mood"
        value={selectedMood}
        required
      />
    </div>
  );
}

// Separate component for MoodSelection with patient-friendly interface
export function PatientMoodSelector({ value, onChange, onSubmit, disabled = false }: {
  value: string;
  onChange: (mood: string) => void;
  onSubmit: (data: { mood: string; note: string }) => void;
  disabled?: boolean;
}) {
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value) {
      alert('Silakan pilih mood Anda terlebih dahulu');
      return;
    }
    onSubmit({ mood: value, note });
  };

  const selectedMoodData = moodOptions.find(mood => mood.id === value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bagaimana Perasaan Anda? 😊
          </h1>
          <p className="text-gray-600">
            Pilih emoji yang paling tepat menggambarkan perasaan Anda saat ini
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mood Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <span>🎭</span>
                Pilih Mood Anda
              </CardTitle>
              <CardDescription>
                Klik emoji yang paling sesuai dengan perasaan Anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-6">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => onChange(mood.id)}
                    disabled={disabled}
                    className={`
                      relative p-6 rounded-xl border-2 transition-all duration-200 transform hover:scale-105
                      ${value === mood.id
                        ? `${mood.color} ring-2 ring-offset-2 ring-blue-500 shadow-lg scale-105`
                        : 'bg-white border-gray-200 hover:border-gray-300'
                      }
                      ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <div className="text-4xl mb-2">{mood.emoji}</div>
                    <div className="text-xs font-medium text-gray-700">{mood.label}</div>

                    {value === mood.id && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Selected mood display */}
              {selectedMoodData && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center gap-4">
                    <div className="text-5xl">{selectedMoodData.emoji}</div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{selectedMoodData.label}</h3>
                      <p className="text-sm text-gray-600">Anda merasa: {selectedMoodData.label}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Note Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <span>📝</span>
                Catatan (Opsional)
              </CardTitle>
              <CardDescription>
                Ada hal tambahan yang ingin Anda sampaikan?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Sakit kepala sedikit, atau Tadi tidur tidak nyenyak..."
                rows={3}
                className="resize-none"
                disabled={disabled}
              />
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={!value || disabled}
              className="flex-1 py-3 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {disabled ? 'Menyimpan...' : 'Simpan Data'}
            </Button>
          </div>

          <input type="hidden" name="mood" value={value} required />
        </form>
      </div>
    </div>
  );
}