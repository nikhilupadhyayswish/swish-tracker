'use client'
import { useState, useCallback, useRef } from 'react'
import Navbar from '@/components/Navbar'
import { useSites } from '@/lib/store'
import { PIPELINE_STAGE_DEFS, StageNote } from '@/lib/types'
import {
  Upload, FileText, FileSpreadsheet, MessageSquare, X,
  CheckCircle2, AlertCircle, ChevronRight, Sparkles, Download
} from 'lucide-react'
import clsx from 'clsx'

interface ParsedUpdate {
  siteName: string
  siteId?: string
  stageId?: string
  stageName?: string
  noteText: string
  timestamp: string
  source: 'whatsapp' | 'upload'
  confidence: 'high' | 'medium' | 'low'
}

// Keyword mappings for stage detection
const STAGE_KEYWORDS: Record<string, string[]> = {
  scoping:            ['scope', 'scoping', 'property visit', 'shortlisted', 'identified'],
  form_filling:       ['form fill', 'filled form', 'form submitted', 'details filled'],
  site_feasibility:   ['feasibility', 'sfr', 'site feasibility report'],
  network_design:     ['network design', 'nda', 'network approval'],
  last_mile:          ['last mile', 'lma', 'connectivity'],
  design_approval:    ['design approval', 'design approved', 'design rejected'],
  kitchen_ops:        ['kitchen ops', 'ops approval', 'koa', 'kitchen operation'],
  design_layout:      ['design layout', 'layout approved', 'floor plan'],
  loi:                ['loi', 'letter of intent', 'loi signed', 'loi sent'],
  documents:          ['document', 'docs collected', 'property docs', 'kyc'],
  legal_review:       ['legal', 'legal review', 'legal team', 'legal approved'],
  agreement_draft:    ['draft agreement', 'agreement draft', 'agreement drafted'],
  agreement_landlord: ['sent to landlord', 'landlord sent', 'agreement sent'],
  landlord_comments:  ['landlord comment', 'landlord revision', 'landlord feedback'],
  agreement_signed:   ['agreement signed', 'signed agreement', 'agreement done'],
  go_live:            ['go live', 'launched', 'kitchen open', 'kitchen live', 'live'],
}

function detectStage(text: string): { stageId: string; stageName: string } | null {
  const lower = text.toLowerCase()
  for (const [stageId, keywords] of Object.entries(STAGE_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      const def = PIPELINE_STAGE_DEFS.find(d => d.id === stageId)
      if (def) return { stageId, stageName: def.name }
    }
  }
  return null
}

function parseWhatsAppChat(text: string, sites: ReturnType<typeof useSites>['sites']): ParsedUpdate[] {
  const updates: ParsedUpdate[] = []
  // WhatsApp export format: [DD/MM/YYYY, HH:MM] Name: Message
  const lineRegex = /^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]?\s*[-–]?\s*([^:]+):\s*(.+)$/

  const lines = text.split('\n')
  for (const line of lines) {
    const match = line.match(lineRegex)
    if (!match) continue
    const [, date, time, author, message] = match
    if (author.toLowerCase().includes('system') || message.toLowerCase().includes('joined') || message.toLowerCase().includes('left')) continue

    // Try to match a site
    let matchedSite = null
    let confidence: ParsedUpdate['confidence'] = 'low'

    for (const site of sites) {
      const siteWords = site.name.toLowerCase().split(' ')
        .concat(site.area?.toLowerCase().split(' ') ?? [])
        .concat([site.city.toLowerCase()])
      const msgLower = message.toLowerCase()
      const matchCount = siteWords.filter(w => w.length > 3 && msgLower.includes(w)).length
      if (matchCount >= 2) { matchedSite = site; confidence = 'high'; break }
      if (matchCount === 1) { matchedSite = site; confidence = 'medium' }
    }

    const stageDetected = detectStage(message)

    // Only include if it seems like a site update
    const isRelevant = stageDetected || message.toLowerCase().includes('site') ||
      message.toLowerCase().includes('landlord') || message.toLowerCase().includes('approval') ||
      message.toLowerCase().includes('kitchen') || message.toLowerCase().includes('property')

    if (!isRelevant) continue

    // Parse date
    const [d, m, y] = date.split('/')
    const fullYear = y.length === 2 ? `20${y}` : y
    const timestamp = new Date(`${fullYear}-${m.padStart(2,'0')}-${d.padStart(2,'0')}T${
      time.replace(/\s?[AP]M/, '').padStart(5, '0')
    }:00`).toISOString()

    updates.push({
      siteName: matchedSite?.name ?? 'Unknown Site',
      siteId: matchedSite?.id,
      stageId: stageDetected?.stageId,
      stageName: stageDetected?.stageName,
      noteText: `[${author}] ${message}`,
      timestamp,
      source: 'whatsapp',
      confidence,
    })
  }

  return updates.slice(0, 50) // cap at 50 for display
}

export default function UploadPage() {
  const { sites, addNote } = useSites()
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [parsing, setParsing] = useState(false)
  const [parsed, setParsed] = useState<ParsedUpdate[]>([])
  const [applied, setApplied] = useState<Set<number>>(new Set())
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (f: File) => {
    setFile(f)
    setParsed([])
    setApplied(new Set())
    setError('')
    setParsing(true)

    try {
      const text = await f.text()
      if (f.name.endsWith('.txt')) {
        const updates = parseWhatsAppChat(text, sites)
        setParsed(updates)
        if (updates.length === 0) setError('No site-related messages found. Make sure this is a WhatsApp chat export (.txt) and your site names/locations appear in the messages.')
      } else if (f.name.endsWith('.csv')) {
        // Basic CSV: expect columns: site_name, stage, note, date
        const rows = text.split('\n').slice(1)
        const updates: ParsedUpdate[] = rows.map(row => {
          const cols = row.split(',')
          return {
            siteName: cols[0]?.trim() || 'Unknown',
            siteId: sites.find(s => s.name.toLowerCase().includes((cols[0]||'').toLowerCase().trim()))?.id,
            stageId: cols[1]?.trim(),
            stageName: PIPELINE_STAGE_DEFS.find(d => d.id === cols[1]?.trim())?.name,
            noteText: cols[2]?.trim() || '',
            timestamp: cols[3]?.trim() ? new Date(cols[3].trim()).toISOString() : new Date().toISOString(),
            source: 'upload' as const,
            confidence: 'medium' as const,
          }
        }).filter(u => u.noteText)
        setParsed(updates)
      } else {
        setError('Unsupported format. Please upload a WhatsApp chat export (.txt) or a CSV file.')
      }
    } catch (e) {
      setError('Failed to parse file. Please check the format.')
    } finally {
      setParsing(false)
    }
  }, [sites])

  function applyUpdate(index: number) {
    const u = parsed[index]
    if (!u.siteId || !u.stageId) return
    addNote(u.siteId, u.stageId, {
      id: `n-upload-${Date.now()}-${index}`,
      author: 'Uploaded',
      text: u.noteText,
      timestamp: u.timestamp,
      source: u.source,
    })
    setApplied(prev => new Set([...prev, index]))
  }

  function applyAll() {
    parsed.forEach((u, i) => { if (u.siteId && u.stageId && !applied.has(i)) applyUpdate(i) })
  }

  const highConfidence = parsed.filter((u, i) => u.confidence === 'high' && u.siteId && u.stageId)
  const canApplyAll = highConfidence.length > 0

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-800">Upload & Analyse Data</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload a WhatsApp chat export (.txt) or a CSV sheet to auto-detect site updates and fill the pipeline.
          </p>
        </div>

        {/* Upload zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
          onClick={() => inputRef.current?.click()}
          className={clsx(
            'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
            dragOver ? 'border-violet-400 bg-violet-50' : 'border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50'
          )}
        >
          <input ref={inputRef} type="file" accept=".txt,.csv,.xlsx" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-violet-50 rounded-2xl">
              <Upload className="w-8 h-8 text-violet-500" />
            </div>
            <div>
              <p className="font-medium text-slate-700">Drop your file here, or click to browse</p>
              <p className="text-sm text-slate-400 mt-1">
                Supports: WhatsApp chat export (.txt) · CSV · Excel (.xlsx coming soon)
              </p>
            </div>
            <div className="flex gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> WhatsApp .txt</span>
              <span className="flex items-center gap-1"><FileSpreadsheet className="w-3 h-3" /> .csv spreadsheet</span>
            </div>
          </div>
        </div>

        {/* How to export WhatsApp */}
        <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-emerald-700">
              <p className="font-medium mb-1">How to export a WhatsApp chat:</p>
              <p>Open the group chat → tap ⋮ (3 dots) → More → Export chat → Without media → share the .txt file here.</p>
            </div>
          </div>
        </div>

        {/* Parsing state */}
        {parsing && (
          <div className="mt-6 flex items-center gap-3 text-sm text-violet-600 bg-violet-50 rounded-xl p-4">
            <Sparkles className="w-5 h-5 animate-spin" />
            Analysing file and matching to your sites...
          </div>
        )}

        {error && (
          <div className="mt-6 flex items-center gap-3 text-sm text-red-600 bg-red-50 rounded-xl p-4">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        )}

        {/* Results */}
        {parsed.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Found {parsed.length} relevant message{parsed.length !== 1 ? 's' : ''}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {highConfidence.length} high-confidence matches ready to apply
                </p>
              </div>
              {canApplyAll && (
                <button
                  onClick={applyAll}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Apply All High-Confidence
                </button>
              )}
            </div>

            <div className="space-y-3">
              {parsed.map((u, i) => (
                <div key={i} className={clsx(
                  'bg-white rounded-xl border p-4 transition-all',
                  applied.has(i) ? 'border-emerald-200 opacity-60' : 'border-slate-200'
                )}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full',
                          u.confidence === 'high' ? 'bg-emerald-100 text-emerald-700' :
                          u.confidence === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                        )}>
                          {u.confidence} confidence
                        </span>
                        <span className="text-xs font-medium text-violet-700">{u.siteName}</span>
                        {u.stageName && (
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <ChevronRight className="w-3 h-3" /> {u.stageName}
                          </span>
                        )}
                        <span className="text-xs text-slate-400">
                          {new Date(u.timestamp).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2">{u.noteText}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {applied.has(i) ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-600">
                          <CheckCircle2 className="w-4 h-4" /> Applied
                        </span>
                      ) : u.siteId && u.stageId ? (
                        <button
                          onClick={() => applyUpdate(i)}
                          className="text-xs bg-violet-100 hover:bg-violet-200 text-violet-700 px-3 py-1.5 rounded-lg transition-colors font-medium"
                        >
                          Apply
                        </button>
                      ) : (
                        <span className="text-xs text-slate-300">No match</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CSV Template download */}
        <div className="mt-8 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">Download CSV template</p>
              <p className="text-xs text-slate-400 mt-0.5">Use this template to bulk-import updates from meetings or calls</p>
            </div>
            <button
              onClick={() => {
                const csv = 'site_name,stage_id,note,date\n"Sector 62 Cloud Kitchen",landlord_comments,"Landlord agreed to reduce rent by 5%","2025-05-20"\n"Cyber Hub Dark Kitchen",kitchen_ops,"Ops team visited the site","2025-05-19"'
                const blob = new Blob([csv], { type: 'text/csv' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url; a.download = 'swish_tracker_template.csv'; a.click()
              }}
              className="flex items-center gap-2 text-xs bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 py-2 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
