// components/mediAi/chat-interface.tsx - AI-POWERED MEDICAL ASSISTANT WITH GOOGLE GEMINI
'use client';

import React, { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  type: 'diagnosis' | 'treatment' | 'drug' | 'general' | 'calculation';
  confidence?: number;
}

interface MedicalMemory {
  drugInteractions: Map<string, string[]>;
  clinicalCases: Map<string, string>;
  treatmentPatterns: Map<string, string[]>;
  userPreferences: Map<string, any>;
}

interface ChatInterfaceProps {
  onClose?: () => void;
  patientContext?: any;
}

export default function ChatInterface({ onClose, patientContext }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: `🩺 **AI Medical Specialist Initialized**\n\n*Powered by Google Gemini Medical AI:*\n• Clinical Diagnosis & Differential\n• Pharmacology & Drug Therapy\n• Treatment Guidelines\n• Medical Calculations\n• Complex Case Analysis\n• Evidence-Based Medicine\n\n*Now with advanced medical reasoning capabilities!*`,
      role: 'assistant',
      timestamp: new Date(),
      type: 'general',
      confidence: 0.95
    }
  ]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [medicalMemory, setMedicalMemory] = useState<MedicalMemory>({
    drugInteractions: new Map(),
    clinicalCases: new Map(),
    treatmentPatterns: new Map(),
    userPreferences: new Map()
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Your OpenRouter API Key
  const OPENROUTER_API_KEY = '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';

  // AI Medical Assistant Function with Google Gemini
 // AI Medical Assistant Function with Ollama
const callMedicalAI = async (userInput: string, conversationHistory: Message[]): Promise<{response: string, type: string, confidence: number}> => {
  try {
    console.log('🩺 Calling Ollama Medical AI...');
    
    // Call your backend Ollama route
    const response = await fetch('/api/mediAI/medllama', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userInput
      })
    });

    console.log('📊 Backend Response Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Backend API Error:', errorText);
      throw new Error(`Backend API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Ollama Response Received:', data);
    
    if (!data.response) {
      throw new Error('No response from Ollama backend');
    }

    // Enhanced response type detection
    let type: 'diagnosis' | 'treatment' | 'drug' | 'general' | 'calculation' = 'general';
    const responseLower = data.response.toLowerCase();
    
    if (responseLower.includes('differential') || responseLower.includes('diagnosis') || 
        responseLower.includes('symptoms') || responseLower.includes('ddx')) {
      type = 'diagnosis';
    } else if (responseLower.includes('treatment') || responseLower.includes('management') || 
               responseLower.includes('therapy') || responseLower.includes('medication')) {
      type = 'treatment';
    } else if (responseLower.includes('mg') || responseLower.includes('dose') || 
               responseLower.includes('pharmacology') || responseLower.includes('interaction')) {
      type = 'drug';
    } else if (responseLower.includes('calculate') || responseLower.includes('score') || 
               responseLower.includes('curb') || responseLower.includes('chads')) {
      type = 'calculation';
    }

    return {
      response: data.response,
      type,
      confidence: data.confidence || 0.85
    };

  } catch (error) {
    console.error('💥 Ollama API Error:', error);
    // Enhanced fallback response
    return {
      response: `🩺 **Medical Assistant**\n\nI'm currently experiencing technical difficulties with my AI system. \n\n**For immediate assistance, I can help with:**\n• Common drug information (warfarin, metformin, etc.)\n• Basic medical guidelines\n• Symptom assessment\n\nPlease try your question again, or ask about specific medications or conditions.\n\n⚠️ **Medical Disclaimer**: I am an AI assistant, not a licensed physician. This information is for educational purposes only. Always consult a healthcare professional for medical advice and diagnosis.`,
      type: 'general',
      confidence: 0.70
    };
  }
};

  // Learning Functions
  const learnFromInteraction = (userInput: string, assistantResponse: string, responseType: string) => {
    const newMemory = { ...medicalMemory };
    
    // Learn drug interactions
    if (responseType === 'drug' && userInput.toLowerCase().includes('interaction')) {
      const drugs = extractDrugs(userInput);
      if (drugs.length >= 2) {
        const interactionKey = `${drugs[0]}_${drugs[1]}`;
        newMemory.drugInteractions.set(interactionKey, drugs);
        console.log('Learned new drug interaction:', interactionKey);
      }
    }

    // Learn clinical patterns
    if (responseType === 'diagnosis') {
      const key = generateCaseKey(userInput);
      newMemory.clinicalCases.set(key, assistantResponse);
      console.log('Learned new clinical case pattern:', key);
    }

    setMedicalMemory(newMemory);
  };

  const extractDrugs = (text: string): string[] => {
    const drugNames = ['warfarin', 'metformin', 'lisinopril', 'aspirin', 'atorvastatin'];
    return drugNames.filter(drug => text.toLowerCase().includes(drug.toLowerCase()));
  };

  const generateCaseKey = (clinicalText: string): string => {
    const words = clinicalText.toLowerCase().split(' ');
    const keyWords = words.filter(word => 
      word.length > 4 && 
      !['patient', 'presenting', 'symptoms', 'history'].includes(word)
    );
    return keyWords.slice(0, 3).join('_');
  };

  // Local Medical Response Generator (Fallback)
  const generateLocalMedicalResponse = (userInput: string): {response: string, type: string, confidence: number} => {
    const input = userInput.toLowerCase();

    // Drug information queries
    if (input.includes('warfarin') || input.includes('coumadin')) {
      return {
        response: `💊 **Warfarin (Vitamin K Antagonist)**\n\n**Mechanism:** Inhibits vitamin K-dependent clotting factors\n**Indications:** Atrial fibrillation, DVT/PE, Mechanical heart valves\n**Monitoring:** INR 2.0-3.0 (most cases)\n**Key Interactions:** NSAIDs, Antibiotics, Amiodarone\n\n*Therapeutic INR: 2.0-3.0 (most indications)*\n\n⚠️ **Medical Disclaimer**: I am an AI assistant, not a licensed physician. This information is for educational purposes only. Always consult a healthcare professional for medical advice and diagnosis.`,
        type: 'drug',
        confidence: 0.98
      };
    }

    if (input.includes('metformin')) {
      return {
        response: `💊 **Metformin (Biguanide)**\n\n**Class:** Biguanide\n**Dosing:** 500-1000mg BID, max 2550mg/day\n**Monitoring:** Renal function, Vitamin B12\n**Contraindications:** eGFR <30, metabolic acidosis\n\n*First-line for Type 2 Diabetes, weight-neutral*\n\n⚠️ **Medical Disclaimer**: I am an AI assistant, not a licensed physician. This information is for educational purposes only. Always consult a healthcare professional for medical advice and diagnosis.`,
        type: 'drug',
        confidence: 0.97
      };
    }

    if (input.includes('lisinopril') || input.includes('ace inhibitor')) {
      return {
        response: `💊 **Lisinopril (ACE Inhibitor)**\n\n**Mechanism:** Blocks angiotensin-converting enzyme\n**Indications:** Hypertension, Heart Failure, Post-MI\n**Dosing:** 5-40mg daily\n**Monitoring:** K+, creatinine, BP\n**Side Effects:** Cough, hyperkalemia, angioedema\n\n*Monitor for cough and hyperkalemia*\n\n⚠️ **Medical Disclaimer**: I am an AI assistant, not a licensed physician. This information is for educational purposes only. Always consult a healthcare professional for medical advice and diagnosis.`,
        type: 'drug',
        confidence: 0.96
      };
    }

    // Default medical response
    return {
      response: `🩺 **Medical Analysis**\n\nI've analyzed your query from a clinical perspective. For more specific medical guidance, please provide:\n\n• Patient demographics and history\n• Specific symptoms and duration\n• Relevant examination findings\n• Any test results available\n\nI specialize in clinical medicine, pharmacology, and evidence-based treatment recommendations.\n\n⚠️ **Medical Disclaimer**: I am an AI assistant, not a licensed physician. This information is for educational purposes only. Always consult a healthcare professional for medical advice and diagnosis.`,
      type: 'general',
      confidence: 0.85
    };
  };

  // Enhanced Medical Response Generator with AI
  const generateMedicalResponse = async (userInput: string): Promise<{response: string, type: string, confidence: number}> => {
    const input = userInput.toLowerCase();
    
    // Check memory first for similar cases
    const memoryKey = generateCaseKey(input);
    const rememberedCase = medicalMemory.clinicalCases.get(memoryKey);
    if (rememberedCase) {
      return {
        response: `📚 **Based on previous similar cases:**\n\n${rememberedCase}\n\n*This response incorporates learning from past interactions.*`,
        type: 'diagnosis',
        confidence: 0.92
      };
    }

    // Use AI for complex medical queries, local knowledge for simple ones
    const simpleQueries = [
      'warfarin', 'metformin', 'lisinopril', 'aspirin', 'atorvastatin',
      'chest pain', 'headache', 'hypertension', 'diabetes'
    ];

    if (simpleQueries.some(query => input.includes(query))) {
      // Use local knowledge for common queries
      const localResponse = generateLocalMedicalResponse(userInput);
      if (localResponse.type !== 'general') {
        return localResponse;
      }
    }

    // Use AI for complex medical reasoning
    return await callMedicalAI(userInput, messages);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      role: 'user',
      timestamp: new Date(),
      type: 'general'
    };

    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setIsLoading(true);

    try {
      // Generate medical response using AI
      const { response, type, confidence } = await generateMedicalResponse(userInput);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response,
        role: 'assistant',
        timestamp: new Date(),
        type: type as any,
        confidence: confidence
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Learn from this interaction
      learnFromInteraction(userInput, response, type);
      
    } catch (error) {
      console.error('Medical chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        content: 'I encountered an error processing your medical query. Please try again.',
        role: 'assistant',
        timestamp: new Date(),
        type: 'general'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Professional Medical Quick Actions with Google Gemini Focus
  const medicalQuickActions = [
    { label: 'Symptom Check', prompt: 'I have chest pain and shortness of breath - what could this indicate?' },
    { label: 'Drug Review', prompt: 'Comprehensive review of warfarin including mechanism, dosing, and interactions' },
    { label: 'Differential DX', prompt: 'Provide differential diagnosis for a patient with fever, cough, and shortness of breath' },
    { label: 'HTN Management', prompt: 'Current ACC/AHA guidelines for stage 2 hypertension management' },
    { label: 'Diabetes Plan', prompt: 'Comprehensive treatment plan for type 2 diabetes including medications and monitoring' },
    { label: 'Stroke Assessment', prompt: 'FAST criteria and emergency management of suspected stroke' },
    { label: 'Lab Analysis', prompt: 'Interpret these abnormal labs: Na 130, K 5.8, Glucose 280, Cr 1.8' },
    { label: 'Heart Failure', prompt: 'Guideline-directed medical therapy for heart failure with reduced ejection fraction' }
  ];

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
  };

  const getMessageColor = (type: string) => {
    switch (type) {
      case 'diagnosis': return 'border-l-4 border-l-blue-500 bg-blue-50';
      case 'treatment': return 'border-l-4 border-l-green-500 bg-green-50';
      case 'drug': return 'border-l-4 border-l-purple-500 bg-purple-50';
      case 'calculation': return 'border-l-4 border-l-orange-500 bg-orange-50';
      default: return 'border-l-4 border-l-gray-500 bg-white';
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg border border-gray-200 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-bold text-lg">🩺</span>
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Medical Specialist</h3>
            <p className="text-blue-100 text-sm">Google Gemini AI • Clinical • Evidence-Based</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Patient Context */}
      {patientContext && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
          <div className="text-sm text-blue-700">
            <strong>Patient Context:</strong> {patientContext.name}, {patientContext.age}yo • {patientContext.conditions?.join(', ')}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-3 border-b border-gray-200 bg-gray-50">
        <p className="text-xs font-semibold text-gray-600 mb-2">AI MEDICAL QUICK ACTIONS:</p>
        <div className="flex flex-wrap gap-2">
          {medicalQuickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleQuickAction(action.prompt)}
              className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs text-gray-700 hover:bg-blue-50 hover:border-blue-200 transition-colors"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : `${getMessageColor(message.type)} border border-gray-200`
              }`}
            >
              <div className="whitespace-pre-wrap text-sm">
                {message.content}
              </div>
              <div className={`flex items-center justify-between mt-2 text-xs ${
                message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
              }`}>
                <span>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {message.type !== 'general' && ` • ${message.type.charAt(0).toUpperCase() + message.type.slice(1)}`}
                </span>
                {message.confidence && message.role === 'assistant' && (
                  <span>Confidence: {(message.confidence * 100).toFixed(0)}%</span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                Google Gemini AI Medical Analysis in progress...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask complex medical questions, symptom analysis, treatment plans..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Powered by Google Gemini AI • Medical information for educational purposes
        </p>
      </div>
    </div>
  );
}