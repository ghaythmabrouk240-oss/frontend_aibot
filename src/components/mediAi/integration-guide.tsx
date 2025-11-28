// components/mediAI/integration-guide.tsx
'use client'

import { useState } from 'react'
import { Code, Copy, Check, ExternalLink } from 'lucide-react'

interface IntegrationGuideProps {
  onClose?: () => void;
}

export default function IntegrationGuide({ onClose }: IntegrationGuideProps) {
  const [copied, setCopied] = useState<string | null>(null)

  const integrationCode = `
<!-- MediAI Pro Integration Script -->
<script src="https://your-domain.com/mediAI-pro.js"></script>
<script>
  MediAIPro.init({
    apiKey: 'your-api-key',
    theme: 'medical', // medical, modern, dark, light
    position: 'bottom-right', // bottom-right, bottom-left, top-right, top-left
    features: ['chat', 'voice', 'files', 'reports'],
    patientId: 'optional-patient-id',
    onReady: function() {
      console.log('MediAI Pro loaded successfully');
    }
  });
</script>
  `.trim()

  const reactIntegrationCode = `
// React Component Integration
import { MediAIProvider, FloatingMediAIBall } from '@mediAI-pro/react';

function App() {
  return (
    <MediAIProvider
      apiKey="your-api-key"
      config={{
        theme: 'medical',
        features: ['chat', 'voice', 'files', 'reports']
      }}
    >
      <YourApp />
      <FloatingMediAIBall />
    </MediAIProvider>
  );
}
  `.trim()

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const integrationMethods = [
    {
      id: 'html',
      name: 'HTML Website',
      code: integrationCode,
      description: 'Add to any website with simple script tag'
    },
    {
      id: 'react',
      name: 'React Application',
      code: reactIntegrationCode,
      description: 'React components for seamless integration'
    },
    {
      id: 'api',
      name: 'REST API',
      code: 'POST /api/mediAI/chat\nContent-Type: application/json\n\n{\n  "message": "Patient symptoms",\n  "patientId": "123",\n  "context": {}\n}',
      description: 'Direct API integration for custom applications'
    }
  ]

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-center flex-1">
          <h3 className="font-bold text-lg text-gray-800 mb-2">Integrate MediAI Pro</h3>
          <p className="text-sm text-gray-600">
            Add advanced medical AI to any healthcare application
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors ml-4"
          >
            ✕
          </button>
        )}
      </div>

      {/* Integration Methods */}
      <div className="space-y-4">
        {integrationMethods.map((method) => (
          <div key={method.id} className="border border-gray-300 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-300">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-gray-800">{method.name}</h4>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </div>
                <button
                  onClick={() => copyToClipboard(method.code, method.id)}
                  className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  {copied === method.id ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied === method.id ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <pre className="p-4 bg-white text-sm overflow-x-auto">
              <code>{method.code}</code>
            </pre>
          </div>
        ))}
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg text-center">
          <Code className="w-6 h-6 mx-auto mb-2 text-blue-600" />
          <div className="text-sm font-medium text-gray-800">Easy Setup</div>
          <div className="text-xs text-gray-600">5 minutes</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg text-center">
          <div className="text-sm font-medium text-gray-800">HIPAA Ready</div>
          <div className="text-xs text-gray-600">Compliant</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg text-center">
          <div className="text-sm font-medium text-gray-800">Multi-Platform</div>
          <div className="text-xs text-gray-600">Web & Mobile</div>
        </div>
        <div className="p-3 bg-orange-50 rounded-lg text-center">
          <div className="text-sm font-medium text-gray-800">Customizable</div>
          <div className="text-xs text-gray-600">Brand & Theme</div>
        </div>
      </div>

      {/* Documentation Link */}
      <div className="text-center">
        <button className="flex items-center gap-2 mx-auto px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-colors">
          <ExternalLink className="w-4 h-4" />
          View Full Documentation
        </button>
      </div>
    </div>
  )
}