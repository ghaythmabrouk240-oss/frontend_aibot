'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot } from 'lucide-react';
import MediAIPanel from './panel';

// Import all your components
import VoiceRecorder from './voice-recorder';
import ChatInterface from './chat-interface';
import PatientManagement from './patient-management';
import ClinicalDashboard from './clinical-dashboard';
import ReportGenerator from './report-generator';
import ConsultationAnalyzer from './consultation-analyzer';
import RealTimeMonitor from './real-time-monitor';
import IntegrationGuide from './integration-guide';

interface FloatingBallProps {
  onClick?: () => void;
}

export default function FloatingBall({ onClick }: FloatingBallProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hasMoved, setHasMoved] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const ballRef = useRef<HTMLDivElement>(null);

  // Drag functionality (keep your existing code)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isExpanded) return;
    
    setIsDragging(true);
    const rect = ballRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || isExpanded) return;

    const container = ballRef.current?.parentElement;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    let newX = e.clientX - containerRect.left - dragOffset.x;
    let newY = e.clientY - containerRect.top - dragOffset.y;

    newX = Math.max(0, Math.min(newX, window.innerWidth - 80));
    newY = Math.max(0, Math.min(newY, window.innerHeight - 80));

    setPosition({ x: newX, y: newY });
    setHasMoved(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleFeatureSelect = (feature: string) => {
    setSelectedFeature(feature);
    setIsExpanded(false);
  };

  const handleCloseFeature = () => {
    setSelectedFeature(null);
  };

  // Enhanced click handler - single click opens chat, double click opens panel
  const [clickCount, setClickCount] = useState(0);
  
  const handleBallClick = () => {
    if (isDragging) return;
    
    setClickCount(prev => prev + 1);
    
    setTimeout(() => {
      if (clickCount === 0) {
        // Single click - open chat directly if onClick prop provided
        if (onClick) {
          onClick();
        } else {
          // Fallback to opening panel
          setIsExpanded(true);
        }
      }
      setClickCount(0);
    }, 300);
  };

  const handleDoubleClick = () => {
    setIsExpanded(true);
  };

  // Render the selected feature
  const renderFeatureModal = () => {
    if (!selectedFeature) return null;

    const featureComponents = {
      'voice-recorder': <VoiceRecorder onClose={handleCloseFeature} />,
      'chat-interface': <ChatInterface onClose={handleCloseFeature} />,
      'patient-management': <PatientManagement onClose={handleCloseFeature} />,
      'clinical-dashboard': <ClinicalDashboard onClose={handleCloseFeature} />,
      'resume-generator': <ReportGenerator onClose={handleCloseFeature} />,
      'test-order': <div className="p-8 text-center">🧪 Test Order System - Coming Soon</div>,
      'real-time-monitor': <RealTimeMonitor onClose={handleCloseFeature} />,
      'consultation-analyzer': <ConsultationAnalyzer onClose={handleCloseFeature} />,
      'integration-guide': <IntegrationGuide onClose={handleCloseFeature} />
    };

    const featureTitles = {
      'voice-recorder': 'Voice Recorder & Transcription',
      'chat-interface': 'AI Medical Chat Assistant',
      'patient-management': 'Patient Management System',
      'clinical-dashboard': 'Clinical Dashboard & Analytics',
      'resume-generator': 'Medical Report Generator',
      'test-order': 'Laboratory Test Orders',
      'real-time-monitor': 'Real-Time System Monitor',
      'consultation-analyzer': 'Consultation Analysis',
      'integration-guide': 'Integration & API Guide'
    };

    return (
      <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
          <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h2 className="text-2xl font-bold">
              {featureTitles[selectedFeature as keyof typeof featureTitles]}
            </h2>
            <button 
              onClick={handleCloseFeature}
              className="text-white hover:bg-white/20 p-2 rounded-full transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {featureComponents[selectedFeature as keyof typeof featureComponents]}
          </div>
        </div>
      </div>
    );
  };

  if (isExpanded) {
    return (
      <div className="fixed z-50" style={{ right: '2rem', bottom: '2rem' }}>
        <MediAIPanel 
          onClose={() => setIsExpanded(false)} 
          onFeatureSelect={handleFeatureSelect}
        />
      </div>
    );
  }

  return (
    <>
      <div
        ref={ballRef}
        className="fixed z-50"
        style={hasMoved ? {
          left: `${position.x}px`,
          top: `${position.y}px`
        } : {
          right: '2rem',
          bottom: '2rem'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <button
          onClick={handleBallClick}
          onDoubleClick={handleDoubleClick}
          className={`bg-gradient-to-br from-purple-400 via-purple-300 to-purple-500 hover:from-purple-500 hover:via-purple-400 hover:to-purple-600 text-white p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center w-20 h-20 hover:scale-125 hover:shadow-purple-400/60 group ${
            isDragging ? 'cursor-grabbing scale-125' : 'cursor-grab'
          }`}
          aria-label="Open MediAI Assistant - Single click for chat, double click for all features"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-200 to-transparent opacity-30 rounded-full animate-pulse"></div>
          <Bot className="w-10 h-10 relative z-10 group-hover:scale-110 transition-transform duration-300" />
          
          {/* Tooltip */}
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
            Click for chat • Double-click for all features
          </div>
        </button>
      </div>
      {renderFeatureModal()}
    </>
  );
}