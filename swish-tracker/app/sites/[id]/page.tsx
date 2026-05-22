'use client'
import { useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSites } from '@/lib/store'
import { PIPELINE_STAGE_DEFS, PipelineStage, StageStatus } from '@/lib/types'
import Navbar from '@/components/Navbar'
import {
  ArrowLeft, MapPin, User, Phone, Home, Ruler, IndianRupee,
  CheckCircle2, Clock, AlertCircle, Circle, ChevronDown, ChevronUp,
  MessageSquare, Plus, Flag, Check
} from 'lucide-react'
import clsx from 'clsx'
import { format, parseISO, differenceInDays } from 'date-fns'

const statusIcons = {
  completed:   { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500' },
  in_progress: { icon: Clock,        color: 'text-violet-500',  bg: 'bg-violet-500'  },
  blocked:     { icon: AlertCircle,  color: 'text-red-500',     bg: 'bg-red-500'     },
  pending:     { icon: Circle,       color: 'text-slate-300',   bg: 'bg-slate-200'   },
  skipped:     { icon: Circle,       color: 'text-slate-300',   bg: 'bg-slate-200'   },
}

function StageRow({
  stage, stageDef, isLast, onUpdateStatus, onAddNote,
}: {
  stage: PipelineStage
  stageDef: typeof PIPELINE_STAGE_DEFS[0]
  isLast: boolean
  onUpdateStatus: (status: StageStatus) => void
  onAddNote: (text: string) => void
}) {
  const [expanded, setExpanded] = useState(stage.status === 'in_progress' || stage.status === 'blocked')
  const [noteText, setNoteText] = useState('')
  const cfg = statusIcons[stage.status]
  const Icon = cfg.icon

  return (
    <div className="relative">
      {/* Connector line */}
      {!isLast && (
        <div className={clsx(
          'absolute left-[23px] top-10 w-0.5 h-full -bottom-0 z-0',
          stage.status === 'completed' ? 'bg-emerald-200' : 'bg-slate-100'
        )} />
      )}

      <div className={clsx(
        'relative flex gap-4 pb-4',
        stage.status === 'blocked' && 'opacity-100'
      )}>
        {/* Icon */}
        <div className={clsx(
          'w-12 h-10 rounded-xl flex items-center justify-center flex-shrink-0 z-10 shadow-sm',
          stage.status === 'completed' ? 'bg-emerald-50' :
          stage.status === 'in_progress' ? 'bg-violet-50' :
          stage.status === 'blocked' ? 'bg-red-50' : 'bg-slate-50'
        )}>
          <Icon className={clsx('w-5 h-5', cfg.color)} />
        </div>

        {/* Content */}
        <div className={clsx(
          'flex-1 bg-white rounded-xl border p-4 transition-all',
          stage.status === 'in_progress' ? 'border-violet-200 shadow-sm' :
          stage.status === 'blocked' ? 'border-red-200 shadow-sm' :
          stage.status === 'completed' ? 'border-emerald-100' : 'border-slate-100'
        )}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm">{stageDef.icon}</span>
                <h3 className={clsx(
                  'font-medium text-sm',
                  stage.status === 'pending' ? 'text-slate-400' : 'text-slate-800'
                )}>
                  {stage.name}
                </h3>
                {stage.delayDays && stage.delayDays > 0 && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <Flag className="w-3 h-3" />
                    +{stage.delayDays}d delay
                  </span>
                )}
              </div>
              {stage.completedAt && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Completed {format(parseISO(stage.completedAt), 'dd MMM yyyy')}
                  {stage.daysInStage && ` · took ${stage.daysInStage} days`}
                </p>
              )}
              {stage.startedAt && !stage.completedAt && (
                <p className="text-xs text-slate-400 mt-0.5">
                  Started {format(parseISO(stage.startedAt), 'dd MMM yyyy')}
                  {' · '}{differenceInDays(new Date(), parseISO(stage.startedAt))} days in progress
                </p>
              )}
              {stage.blockerReason && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {stage.blockerReason}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 ml-2">
              {stage.status === 'in_progress' && (
                <button
                  onClick={() => onUpdateStatus('completed')}
                  className="flex items-center gap-1 text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1 rounded-lg transition-colors"
                >
                  <Check className="w-3 h-3" /> Mark Done
                </button>
              )}
              {stage.status === 'pending' && (
                <button
                  onClick={() => onUpdateStatus('in_progress')}
                  className="flex items-center gap-1 text-xs bg-violet-500 hover:bg-violet-600 text-white px-2.5 py-1 rounded-lg transition-colors"
                >
                  Start
                </button>
              )}
              {(stage.notes.length > 0 || stage.status !== 'pending') && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
              )}
            </div>
          </div>

          {/* Expanded: notes + add note */}
          {expanded && (
            <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
              {stage.notes.map(note => (
                <div key={note.id} className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare className="w-3 h-3 text-violet-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-700">{note.author}</span>
                      <span className="text-[10px] text-slate-400">{format(parseISO(note.timestamp), 'dd MMM, hh:mm a')}</span>
                      {note.source === 'whatsapp' && (
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded">WhatsApp</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{note.text}</p>
                  </div>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && noteText.trim()) { onAddNote(noteText); setNoteText('') }}}
                  placeholder="Add a note... (press Enter)"
                  className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-300"
                />
                <button
                  onClick={() => { if (noteText.trim()) { onAddNote(noteText); setNoteText('') }}}
                  className="p-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SiteDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { sites, updateStage, addNote, updateSite } = useSites()
  const site = sites.find(s => s.id === id)

  const completedStages = site?.stages.filter(s => s.status === 'completed').length ?? 0
  const totalStages = site?.stages.length ?? 1
  const progress = Math.round((completedStages / totalStages) * 100)

  if (!site) return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-400">Site not found.</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Back + header */}
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <div className="flex flex-wrap items-start gap-4 justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800">{site.name}</h1>
              <div className="flex flex-wrap gap-4 mt-2">
                {[
                  { icon: MapPin, val: site.location },
                  site.assignedTo && { icon: User, val: site.assignedTo },
                  site.landlordName && { icon: Home, val: site.landlordName },
                  site.landlordContact && { icon: Phone, val: site.landlordContact },
                  site.carpetArea && { icon: Ruler, val: `${site.carpetArea} sq ft` },
                  site.rentPerMonth && { icon: IndianRupee, val: `₹${site.rentPerMonth.toLocaleString()}/mo` },
                ].filter(Boolean).map(({ icon: Icon, val }, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-violet-700">{progress}%</p>
              <p className="text-xs text-slate-400">{completedStages}/{totalStages} stages complete</p>
              <div className="w-32 h-2 bg-slate-100 rounded-full mt-2 ml-auto overflow-hidden">
                <div className="h-full bg-violet-500 rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          {/* Tags */}
          {site.tags && site.tags.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {site.tags.map(tag => (
                <span key={tag} className="text-xs bg-violet-50 text-violet-600 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Pipeline */}
        <div className="space-y-0">
          {site.stages.map((stage, i) => {
            const def = PIPELINE_STAGE_DEFS.find(d => d.id === stage.id)!
            return (
              <StageRow
                key={stage.id}
                stage={stage}
                stageDef={def}
                isLast={i === site.stages.length - 1}
                onUpdateStatus={(status) => {
                  const now = new Date().toISOString()
                  updateStage(site.id, stage.id, {
                    status,
                    ...(status === 'in_progress' ? { startedAt: now } : {}),
                    ...(status === 'completed' ? {
                      completedAt: now,
                      daysInStage: stage.startedAt
                        ? differenceInDays(new Date(), parseISO(stage.startedAt))
                        : 0,
                    } : {}),
                  })
                  // Auto-start next stage
                  if (status === 'completed' && i < site.stages.length - 1) {
                    const nextStage = site.stages[i + 1]
                    updateStage(site.id, nextStage.id, { status: 'in_progress', startedAt: now })
                    updateSite(site.id, { currentStageId: nextStage.id })
                  }
                }}
                onAddNote={(text) => addNote(site.id, stage.id, {
                  id: `n-${Date.now()}`,
                  author: 'You',
                  text,
                  timestamp: new Date().toISOString(),
                  source: 'manual',
                })}
              />
            )
          })}
        </div>
      </main>
    </div>
  )
}
