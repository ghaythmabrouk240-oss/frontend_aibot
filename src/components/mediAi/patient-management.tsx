// components/mediAI/patient-management.tsx
'use client'

import { useState, useEffect } from 'react'
import { AlertCircle, Clock, User, Trash2, CheckCircle } from 'lucide-react'

interface Patient {
  id: string
  name: string
  age: number
  email?: string
  phone?: string
  conditions: string[]
  medications: string[]
  lastVisit: string
  nextReminder?: string
}

interface PatientManagementProps {
  onPatientSelect?: (patient: Patient) => void
  onClose?: () => void
}

export default function PatientManagement({ onPatientSelect, onClose }: PatientManagementProps) {
  const [patients, setPatients] = useState<Patient[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    email: '',
    phone: '',
    conditions: '',
    medications: '',
  })

  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/mediAI/patients')
      const data = await response.json()
      setPatients(data.patients || [])
    } catch (error) {
      console.error('Error fetching patients:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/mediAI/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          age: parseInt(formData.age),
          email: formData.email,
          phone: formData.phone,
          conditions: formData.conditions.split(',').map((c) => c.trim()),
          medications: formData.medications.split(',').map((m) => m.trim()),
        }),
      })

      if (response.ok) {
        setFormData({ name: '', age: '', email: '', phone: '', conditions: '', medications: '' })
        setShowForm(false)
        fetchPatients()
      }
    } catch (error) {
      console.error('Error adding patient:', error)
    }
  }

  const handleDeletePatient = async (id: string) => {
    try {
      await fetch(`/api/mediAI/patients/${id}`, { method: 'DELETE' })
      fetchPatients()
    } catch (error) {
      console.error('Error deleting patient:', error)
    }
  }

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient.id)
    if (onPatientSelect) {
      onPatientSelect(patient)
    }
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Patient Management</h3>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
        <div className="text-center text-gray-600">Loading patients...</div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header with close button */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">Patient Management</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Header with patient context info */}
      {selectedPatient && (
        <div className="p-3 bg-green-100 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 text-green-700">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Patient Selected for Consultation</span>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
      >
        {showForm ? 'Cancel' : 'Add New Patient'}
      </button>

      {showForm && (
        <form onSubmit={handleAddPatient} className="space-y-3 bg-gray-50 p-3 rounded-lg">
          <input
            type="text"
            placeholder="Patient Name *"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
            required
          />
          <input
            type="number"
            placeholder="Age *"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
          />
          <input
            type="text"
            placeholder="Conditions (comma-separated)"
            value={formData.conditions}
            onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
          />
          <input
            type="text"
            placeholder="Medications (comma-separated)"
            value={formData.medications}
            onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-800"
          />
          <button
            type="submit"
            className="w-full py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
          >
            Save Patient
          </button>
        </form>
      )}

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {patients.length === 0 ? (
          <p className="text-sm text-gray-600 text-center py-4">No patients added yet</p>
        ) : (
          patients.map((patient) => (
            <div 
              key={patient.id} 
              className={`bg-gray-50 p-3 rounded-lg border transition-all cursor-pointer ${
                selectedPatient === patient.id 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-300 hover:border-blue-500/50'
              }`}
              onClick={() => handlePatientSelect(patient)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 flex-1">
                  <User className="w-4 h-4 text-blue-600" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm text-gray-800">{patient.name}</p>
                      {selectedPatient === patient.id && (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600">
                      Age: {patient.age} 
                      {patient.email && ` • ${patient.email}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeletePatient(patient.id)
                  }}
                  className="text-red-600 hover:bg-red-50 p-1 rounded transition-colors"
                  aria-label="Delete patient"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {patient.conditions.length > 0 && (
                <p className="text-xs text-gray-600 mb-1">
                  <strong>Conditions:</strong> {patient.conditions.join(', ')}
                </p>
              )}
              {patient.medications.length > 0 && (
                <p className="text-xs text-gray-600">
                  <strong>Medications:</strong> {patient.medications.join(', ')}
                </p>
              )}
              <div className="mt-2 pt-2 border-t border-gray-300/50">
                <p className="text-xs text-gray-600">
                  Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      {selectedPatient && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700 mb-2">
            <strong>Selected Patient Ready</strong>
          </p>
          <p className="text-xs text-gray-600">
            This patient's information will be used for AI consultations and medical context.
          </p>
        </div>
      )}
    </div>
  )
}