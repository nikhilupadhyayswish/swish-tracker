'use client'
import { useState } from 'react'
import { useSites } from '@/lib/store'
import { Site, PIPELINE_STAGE_DEFS } from '@/lib/types'
import { X } from 'lucide-react'

export default function AddSiteModal({ onClose }: { onClose: () => void }) {
  const { addSite } = useSites()
  const [form, setForm] = useState({
    name: '', location: '', city: 'Noida', area: '', assignedTo: '',
    landlordName: '', landlordContact: '', propertyType: '', carpetArea: '', rentPerMonth: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const stages = PIPELINE_STAGE_DEFS.map((def, i) => ({
      id: def.id, name: def.name,
      status: i === 0 ? 'in_progress' : 'pending',
      notes: [], documents: [],
    })) as Site['stages']

    addSite({
      id: `site-${Date.now()}`,
      name: form.name, location: form.location,
      city: form.city as Site['city'], area: form.area,
      status: 'active', currentStageId: 'scoping',
      stages, landlordName: form.landlordName,
      landlordContact: form.landlordContact,
      propertyType: form.propertyType,
      carpetArea: form.carpetArea ? Number(form.carpetArea) : undefined,
      rentPerMonth: form.rentPerMonth ? Number(form.rentPerMonth) : undefined,
      assignedTo: form.assignedTo,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">Add New Site</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Site Name *</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                placeholder="e.g. Sector 62 Cloud Kitchen"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Location *</label>
              <input required value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                placeholder="e.g. Sector 62, Noida"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
              <select value={form.city} onChange={e => setForm({...form, city: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300">
                {['Noida','Gurgaon','Delhi','Other'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Area/Sector</label>
              <input value={form.area} onChange={e => setForm({...form, area: e.target.value})}
                placeholder="e.g. Sector 62"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Assigned To</label>
              <input value={form.assignedTo} onChange={e => setForm({...form, assignedTo: e.target.value})}
                placeholder="Team member name"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Property Type</label>
              <input value={form.propertyType} onChange={e => setForm({...form, propertyType: e.target.value})}
                placeholder="e.g. Ground Floor Commercial"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Landlord Name</label>
              <input value={form.landlordName} onChange={e => setForm({...form, landlordName: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Landlord Contact</label>
              <input value={form.landlordContact} onChange={e => setForm({...form, landlordContact: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Carpet Area (sq ft)</label>
              <input type="number" value={form.carpetArea} onChange={e => setForm({...form, carpetArea: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Rent/Month (₹)</label>
              <input type="number" value={form.rentPerMonth} onChange={e => setForm({...form, rentPerMonth: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-slate-200 text-slate-600 text-sm font-medium py-2.5 rounded-lg hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
              Add Site
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
