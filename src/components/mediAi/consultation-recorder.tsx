// components/mediAI/consultation-recorder.tsx
'use client';

import { useState } from 'react';

export default function ConsultationRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<string[]>([]);

  const handleStartRecording = () => {
    setIsRecording(true);
    // Recording logic would go here
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setRecordings(prev => [...prev, `Recording ${prev.length + 1}`]);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-4">Consultation Recorder</h3>
        
        <button
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          className={`px-8 py-4 rounded-full text-white font-semibold text-lg ${
            isRecording
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isRecording ? '⏹️ Stop Recording' : '🎤 Start Recording'}
        </button>

        {isRecording && (
          <div className="mt-4 text-red-600 font-medium">
            ● Recording in progress...
          </div>
        )}
      </div>

      {recordings.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">Previous Recordings</h4>
          <div className="space-y-2">
            {recordings.map((recording, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 border border-gray-200 rounded-lg"
              >
                <span>{recording}</span>
                <div className="space-x-2">
                  <button className="text-blue-600 text-sm">Play</button>
                  <button className="text-green-600 text-sm">Analyze</button>
                  <button className="text-red-600 text-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}