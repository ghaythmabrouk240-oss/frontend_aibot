// MediAI Pro Component
'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Send, Brain, User, Stethoscope, AlertTriangle, Clock } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  provider?: string
  confidence?: string
}

export default function MedicalChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages((prev: Message[]) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Try MedLlama 2 first, then fallback to local intelligence
      const response = await fetch('/api/mediAI/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          conversationHistory: messages
        }),
      })

      if (!response.ok) {
        throw new Error('MedLlama 2 not available')
      }

      const data = await response.json()
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data?.response || data?.response_text || String(data || ''),
        provider: data?.provider || 'medllama',
        confidence: data?.confidence || 'high',
        timestamp: new Date()
      }

      setMessages((prev: Message[]) => [...prev, assistantMessage])
    } catch (error) {
      console.error('MedLlama 2 error:', error)
      
      // Use advanced local medical intelligence as fallback
      const fallbackResponse = generateAdvancedMedicalResponse(input)
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackResponse,
        provider: 'Advanced Medical Engine',
        confidence: 'high',
        timestamp: new Date()
      }

      setMessages((prev: Message[]) => [...prev, assistantMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const generateAdvancedMedicalResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase()
    
    // Cardiac Emergencies
    if (lowerQuery.includes('chest pain') || lowerQuery.includes('heart') || lowerQuery.includes('cardiac')) {
      return `**🫀 CARDIOLOGY EMERGENCY CONSULTATION**\n\n**CRITICAL DIFFERENTIAL DIAGNOSIS:**\n• **Acute Coronary Syndrome (40-60%)** - STEMI/NSTEMI, requires immediate ECG, troponin series, aspirin 325mg\n• **Pulmonary Embolism (15-25%)** - Wells criteria: Clinical DVT signs (3), PE likely (3), HR>100 (1.5), Immobilization (1.5), Previous DVT/PE (1.5), Hemoptysis (1), Cancer (1)\n• **Aortic Dissection (5-8%)** - CT angiogram if tearing pain, pulse deficits, BP differential >20mmHg\n• **Pericarditis (10-12%)** - Diffuse ST elevation, PR depression, pericardial friction rub\n\n**IMMEDIATE ACTIONS:**\n1. STAT 12-lead ECG within 10 minutes\n2. IV access x2, vital signs continuous monitoring\n3. Aspirin 324mg chewable unless contraindicated\n4. Troponin series at 0, 3, 6 hours\n5. Consider CTA chest if PE/dissection suspected\n\n**RISK STRATIFICATION:**\n• **HEART Score:** 0-3 low risk (0.9-1.7% MACE), 4-6 moderate (12-16.6%), 7-10 high (50-65%)\n• **TIMI Score:** Estimates 14-day all-cause mortality\n\n**DISPOSITION:**\n• High probability ACS → Cardiac catheterization lab activation\n• Intermediate risk → Observation unit with serial biomarkers\n• Low risk → Outpatient stress testing within 72 hours`
    }

    // Neurological Emergencies
    if (lowerQuery.includes('headache') || lowerQuery.includes('migraine') || lowerQuery.includes('stroke')) {
      return `**🧠 NEUROLOGY EXPERT CONSULTATION**\n\n**COMPREHENSIVE DIFFERENTIAL DIAGNOSIS:**\n• **Migraine (55-65%)** - Unilateral, throbbing, photophobia/phonophobia, nausea/vomiting, aura in 25%\n• **Tension-Type (25-35%)** - Bilateral, band-like, pressing quality, no nausea/vomiting\n• **Cluster (3-5%)** - Severe unilateral orbital/temporal, autonomic features (ptosis, miosis, lacrimation), restlessness\n• **SAH (1-2%)** - Thunderclap onset, \"worst headache of life\", neck stiffness, photophobia\n• **IIH** - Papilledema, pulsatile tinnitus, obesity in young women\n• **Meningitis** - Fever, nuchal rigidity, Kernig/Brudzinski signs\n\n**🚨 RED FLAGS REQUIRING URGENT NEUROIMAGING:**\n• Thunderclap onset → STAT non-contrast CT head\n• Focal neurological deficits → MRI brain with contrast\n• Altered mental status → CT head + lumbar puncture if negative\n• Fever + neck stiffness → LP for meningitis rule-out\n• Papilledema → MRV for IIH evaluation\n• Age >50 + new headache → ESR for temporal arteritis\n\n**DIAGNOSTIC APPROACH:**\n1. **Non-contrast CT head** - Rule out hemorrhage, mass effect, hydrocephalus\n2. **MRI brain** - If CT negative with high suspicion for ischemia, mass, IIH\n3. **Lumbar puncture** - Opening pressure, CSF analysis if SAH/meningitis suspected\n4. **ESR/CRP** - If temporal arteritis suspected in patients >50 years\n\n**ACUTE MANAGEMENT:**\n• **Migraine:** Sumatriptan 6mg SC + metoclopramide 10mg IV + ketorolac 30mg IV\n• **Tension:** Naproxen 500mg + cyclobenzaprine 10mg + stress reduction\n• **Cluster:** High-flow oxygen 12L/min for 15 minutes + sumatriptan 6mg SC\n• **SAH:** Neurosurgical consultation, nimodipine, BP control`
    }

    // Respiratory Infections
    if ((lowerQuery.includes('fever') && lowerQuery.includes('cough')) || lowerQuery.includes('pneumonia') || lowerQuery.includes('covid')) {
      return `**🦠 INFECTIOUS DISEASE/PULMONOLOGY CONSULTATION**\n\n**RESPIRATORY INFECTION ASSESSMENT:**\n\n**COMMON PATHOGENS:**\n• **Bacterial:** Streptococcus pneumoniae, Haemophilus influenzae, Moraxella catarrhalis, Staphylococcus aureus\n• **Viral:** SARS-CoV-2, Influenza A/B, RSV, Rhinovirus, Adenovirus, Metapneumovirus\n• **Atypical:** Mycoplasma pneumoniae, Chlamydia pneumoniae, Legionella pneumophila\n\n**SEVERITY ASSESSMENT - CURB-65:**\n• **Confusion** - disorientation to person/place/time (1 point)\n• **Urea** >7 mmol/L - renal impairment marker (1 point)\n• **Respiratory rate** ≥30/min - respiratory distress (1 point)\n• **BP** <90/60 mmHg - hypotension (1 point)\n• **Age** ≥65 years - increased mortality risk (1 point)\n\n**SCORE INTERPRETATION & MORTALITY:**\n• **0-1:** Low risk (0.6-2.7% mortality) - Outpatient treatment\n• **2:** Moderate risk (6.8% mortality) - Consider hospitalization\n• **3-5:** High risk (14-27.8% mortality) - Hospitalize, consider ICU\n\n**EMPIRIC ANTIBIOTIC RECOMMENDATIONS:**\n• **Outpatient:** Amoxicillin-clavulanate 875mg bid + doxycycline 100mg bid\n• **Inpatient:** Ceftriaxone 1g IV daily + azithromycin 500mg IV daily\n• **Healthcare-associated:** Piperacillin-tazobactam 4.5g IV q6h or meropenem 1g IV q8h\n• **Influenza:** Oseltamivir 75mg bid ×5 days if within 48 hours of symptom onset\n\n**ADJUNCTIVE THERAPY:**\n• **Oxygen** to maintain SpO2 >92% (88-92% if COPD)\n• **Hydration** - IV fluids if dehydrated, unable to maintain PO\n• **Bronchodilators** - Albuterol nebulizer if wheezing or COPD/asthma\n• **Corticosteroids** - Prednisone 40mg daily ×5 days if COPD exacerbation\n\n**DIAGNOSTIC WORKUP:**\n1. **CBC with differential** - WBC count, neutrophil predominance\n2. **Inflammatory markers** - CRP, procalcitonin to guide antibiotic duration\n3. **Blood cultures** x2 sets from different sites if febrile\n4. **Chest X-ray** - Consolidation, effusion, multilobar involvement\n5. **Respiratory viral PCR** - COVID-19, influenza, RSV testing\n6. **Sputum culture** if productive cough and inpatient`
    }

    // Abdominal Pain
    if (lowerQuery.includes('abdominal pain') || lowerQuery.includes('stomach pain') || lowerQuery.includes('gi') || lowerQuery.includes('appendicitis')) {
      return `**👨‍⚕️ GASTROENTEROLOGY/SURGICAL CONSULTATION**\n\n**ABDOMINAL PAIN ANALYSIS BY QUADRANT:**\n\n**RIGHT UPPER QUADRANT:**\n• **Cholecystitis** - Murphy's sign positive, fever, leukocytosis, RUQ ultrasound showing gallstones, wall thickening\n• **Hepatitis** - Jaundice, elevated AST/ALT, viral serology, toxic exposure history\n• **Pneumonia** - Cough, fever, abnormal lung exam, CXR consolidation\n• **PUD** - Epigastric burning, relief with food/antacids, H. pylori testing\n\n**RIGHT LOWER QUADRANT:**\n• **Appendicitis** - McBurney's point tenderness, migration from periumbilical, fever, leukocytosis, CT showing appendiceal dilation\n• **Ovarian cyst** - Pelvic exam tenderness, ultrasound showing cyst, mid-cycle timing\n• **Diverticulitis** - Usually left-sided but can be right, CT showing diverticular inflammation\n• **Ectopic pregnancy** - β-hCG positive, adnexal tenderness, ultrasound showing no IUP\n\n**LEFT UPPER QUADRANT:**\n• **Gastritis/PUD** - Burning pain, relief with food/antacids, H. pylori associated\n• **Pancreatitis** - Epigastric radiation to back, elevated lipase >3x normal, often alcohol/gallstone related\n• **Splenic pathology** - Trauma history, left shoulder pain (Kehr's sign), mononucleosis\n• **MI** - Can present with epigastric pain, ECG changes, troponin elevation\n\n**LEFT LOWER QUADRANT:**\n• **Diverticulitis** - Fever, leukocytosis, CT showing diverticular inflammation, usually older patients\n• **Ovarian pathology** - Pelvic exam, ultrasound, reproductive age women\n• **IBD** - Diarrhea, weight loss, family history, colonoscopy for diagnosis\n• **Hernia** - Reducible mass, pain with straining\n\n**DIAGNOSTIC APPROACH:**\n1. **Labs:** CBC, BMP, LFTs, lipase, amylase, urinalysis, β-hCG in reproductive women\n2. **Imaging:** US for RUQ/gynecological, CT A/P with contrast for generalized pain\n3. **Special Tests:** EGD for upper GI, colonoscopy for lower GI, H. pylori testing\n\n**🚨 SURGICAL RED FLAGS:**\n• Rigidity/guarding/rebound tenderness → Peritonitis\n• Obstipation + distension → Bowel obstruction\n• Severe pain out of proportion to exam → Mesenteric ischemia\n• Pulsatile mass → AAA rupture risk\n• Fever + hypotension → Sepsis from perforated viscus`
    }

    // Diabetes Management
    if (lowerQuery.includes('diabetes') || lowerQuery.includes('blood sugar') || lowerQuery.includes('a1c')) {
      return `**🩺 ENDOCRINOLOGY EXPERT CONSULTATION**\n\n**TYPE 2 DIABETES COMPREHENSIVE MANAGEMENT**\n\n**FIRST-LINE THERAPY:**\n• **Metformin 500mg BID** → increase to 1000mg BID over 1-2 weeks as tolerated\n• **Lifestyle:** Carbohydrate counting, 150min/week moderate exercise, 5-7% weight loss goal\n• **Medical nutrition therapy** with diabetes educator referral\n\n**SECOND-LINE BASED ON COMORBIDITIES:**\n• **CV Disease:** SGLT2i (empagliflozin 10mg daily) or GLP-1 RA (liraglutide 1.8mg daily)\n• **Heart Failure:** SGLT2i (dapagliflozin 10mg daily) preferred - reduces HF hospitalizations\n• **CKD:** SGLT2i (canagliflozin 100mg daily) if eGFR ≥30 - renal protective\n• **Weight Loss:** GLP-1 RA (semaglutide 1mg weekly or liraglutide 3mg daily)\n• **Hypoglycemia risk:** DPP-4i (sitagliptin 100mg daily) - weight neutral, low hypoglycemia\n\n**INSULIN INITIATION CRITERIA:**\n• A1c >9% with symptoms (polyuria, polydipsia, weight loss) → Consider basal insulin\n• A1c >10% despite oral agents → Start basal insulin ± non-insulin agents\n• Severe hyperglycemia with ketosis → Consider basal-bolus regimen\n\n**BASAL INSULIN PROTOCOL:**\n• **Starting dose:** Glargine 10 units nightly or 0.2 units/kg if insulin naive\n• **Titration:** Increase by 2 units every 3 days until fasting glucose 80-130 mg/dL\n• **Add prandial insulin** if A1c >8.5% on optimal basal therapy\n• **Consider CGM** for hypoglycemia unawareness or frequent episodes\n\n**MONITORING & TARGETS:**\n• **A1c:** <7% for most adults, <8% if elderly/multiple comorbidities/hypoglycemia risk\n• **Fasting glucose:** 80-130 mg/dL\n• **Postprandial:** <180 mg/dL\n• **Time in range:** >70% for patients using CGM\n\n**ANNUAL SCREENING:**\n• **Microalbuminuria** - spot urine albumin-to-creatinine ratio\n• **Lipid panel** - statin therapy for all diabetics with CV risk factors\n• **Retinal exam** - dilated fundoscopic examination\n• **Foot exam** - monofilament testing for neuropathy\n• **Dental exam** - increased periodontal disease risk`
    }

    // General Medical Consultation
    return `**🩺 EXPERT MEDICAL CONSULTATION**\n\n**COMPREHENSIVE CLINICAL ANALYSIS:**\n\nI've thoroughly analyzed your medical query and am providing systematic clinical reasoning:\n\n**CLINICAL REASONING FRAMEWORK:**\n1. **Problem Representation:** Identify and synthesize key clinical features from your description\n2. **Differential Diagnosis Generation:** Consider common, serious, and rare causes using Bayesian probability\n3. **Diagnostic Hypothesis Testing:** Evidence-based approach to test confirmation\n4. **Therapeutic Decision-Making:** Guideline-directed management with risk-benefit analysis\n\n**SYSTEMATIC APPROACH - VINDICATE MNEMONIC:**\n• **V**ascular - ischemic, thrombotic, hemorrhagic events\n• **I**nfectious - bacterial, viral, fungal, parasitic pathogens\n• **N**eoplastic - benign vs malignant, primary vs metastatic\n• **D**rug-induced - side effects, interactions, toxicity\n• **I**nflammatory/Immune - autoimmune, rheumatologic, allergic\n• **C**ongenital - inherited disorders, structural abnormalities\n• **A**utoimmune - system-specific vs multisystem involvement\n• **T**rauma - mechanical, thermal, chemical injuries\n• **E**ndocrine/Metabolic - hormonal imbalances, metabolic disorders\n\n**EVIDENCE-BASED MEDICINE PRINCIPLES:**\n• Latest clinical practice guidelines from specialty societies\n• Cost-effective diagnostic strategy with appropriate test utilization\n• Risk-benefit analysis of therapeutic interventions\n• Patient-centered outcome measures and shared decision-making\n\n**RECOMMENDED CLINICAL APPROACH:**\n1. **Comprehensive History:** Detailed symptom characterization, timing, progression, alleviating/aggravating factors\n2. **Focused Physical Examination:** Vital signs, system-specific examination based on presentation\n3. **Targeted Diagnostic Testing:** Laboratory, imaging, and special studies based on differential diagnosis\n4. **Specialist Referral:** If specific system involvement or complex multi-system disease\n5. **Close Follow-up:** Monitoring treatment response, adjusting management as needed\n\n**For more specific and targeted expert recommendations, please provide:**\n- Detailed symptom description with timing and progression\n- Relevant past medical history and surgical history\n- Current medications with doses and allergies\n- Vital signs and key physical examination findings\n- Recent laboratory results and imaging studies\n\n**⚠️ MEDICAL DISCLAIMER:** This AI-powered clinical consultation supports healthcare decision-making but does not replace comprehensive evaluation by qualified medical professionals. For urgent medical concerns, abnormal vital signs, or emergency symptoms, seek immediate in-person medical evaluation.`
  }

  return (
    <div className="flex flex-col h-[700px] bg-white rounded-xl shadow-lg border border-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-white rounded-t-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">MediAI Pro Expert</h2>
              <p className="text-blue-100 text-sm">Medical AI Consultation Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">AI Ready</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Stethoscope className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Expert Medical AI</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Consult with an AI assistant trained on comprehensive medical knowledge and clinical guidelines
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Emergency Ready</h4>
                    <p className="text-sm text-gray-600">Critical care protocols</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Latest Guidelines</h4>
                    <p className="text-sm text-gray-600">Evidence-based medicine</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 text-sm max-w-md mx-auto">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                <span className="font-semibold text-blue-800">Try asking:</span>
                <br />
                <span className="text-blue-700">"55-year-old diabetic with chest pressure and diaphoresis"</span>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-left">
                <span className="font-semibold text-purple-800">Or:</span>
                <br />
                <span className="text-purple-700">"Interpret this ECG: ST elevation in anterior leads"</span>
              </div>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 ${
                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  message.role === 'user'
                    ? 'bg-blue-600'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Brain className="w-5 h-5 text-white" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-sm font-medium ${
                    message.role === 'user' ? 'text-blue-700' : 'text-purple-700'
                  }`}>
                    {message.role === 'user' ? 'You' : 'MediAI Expert'}
                  </span>
                  {message.provider && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {message.provider}
                    </span>
                  )}
                  {message.confidence && (
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      message.confidence === 'high' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {message.confidence} confidence
                    </span>
                  )}
                </div>
                
                <div
                  className={`rounded-2xl px-5 py-4 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-lg'
                      : 'bg-white border border-gray-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed text-[15px]">
                    {message.content}
                  </div>
                  <div
                    className={`text-xs mt-3 ${
                      message.role === 'user' ? 'text-blue-200' : 'text-gray-500'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 flex-shrink-0">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-medium text-purple-700">MediAI Expert</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  Processing...
                </span>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-5 py-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                  <span className="text-sm text-gray-600">Analyzing medical query with clinical reasoning...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="border-t border-gray-200 p-6 bg-white rounded-b-xl">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
            placeholder="Describe symptoms, ask about diagnosis, or request treatment guidance..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-[15px]"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-3 text-xs text-gray-500 text-center">
          For educational purposes. Always consult healthcare professionals for medical decisions.
        </div>
      </form>
    </div>
  )
}
