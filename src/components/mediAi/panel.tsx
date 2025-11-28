'use client';

interface MediAIPanelProps {
  onClose: () => void;
  onFeatureSelect: (feature: string) => void;
}

export default function MediAIPanel({ onClose, onFeatureSelect }: MediAIPanelProps) {
  const features = [
    { id: 'voice-recorder', icon: '🎙️', title: 'Voice Recorder', description: 'Real-time transcription & analysis' },
    { id: 'chat-interface', icon: '💬', title: 'Chat Assistant', description: 'AI medical conversations' },
    { id: 'patient-management', icon: '👥', title: 'Patient Management', description: 'Patient context & records' },
    { id: 'clinical-dashboard', icon: '📊', title: 'Clinical Dashboard', description: 'System metrics & analytics' },
    { id: 'resume-generator', icon: '📋', title: 'Resume Generator', description: 'Patient summaries & reports' },
    { id: 'test-order', icon: '🧪', title: 'Test Order', description: 'Laboratory requests' },
    { id: 'real-time-monitor', icon: '📈', title: 'Real-Time Monitor', description: 'Performance tracking' },
    { id: 'consultation-analyzer', icon: '🔍', title: 'Consultation Analyzer', description: 'Medical note analysis' },
    { id: 'integration-guide', icon: '🔧', title: 'Integration Guide', description: 'Developer documentation' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 max-h-[80vh] overflow-y-auto border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-900">MediAI Assistant</h3>
        <button 
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          ✕
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onFeatureSelect(feature.id)}
            className="w-full text-left p-4 hover:bg-blue-50 rounded-xl transition-all duration-200 border border-transparent hover:border-blue-200 flex items-center gap-4 group"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{feature.icon}</span>
            <div className="flex-1">
              <div className="font-semibold text-gray-900 text-sm">{feature.title}</div>
              <div className="text-xs text-gray-500">{feature.description}</div>
            </div>
            <div className="text-gray-400 group-hover:text-blue-500 transition-colors">
              →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}