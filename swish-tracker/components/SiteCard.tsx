'use client'
import Link from 'next/link'
import { Site, PIPELINE_STAGE_DEFS } from '@/lib/types'
import { MapPin, User, Clock, AlertCircle, CheckCircle2, Pause } from 'lucide-react'
import clsx from 'clsx'

const statusConfig = {
  active:    { label: 'Active',    bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  on_hold:   { label: 'On Hold',   bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-400'   },
  completed: { label: 'Completed', bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-400'    },
  dropped:   { label: 'Dropped',   bg: 'bg-slate-100',   text: 'text-slate-500',   dot: 'bg-slate-400'   },
}

export default function SiteCard({ site }: { site: Site }) {
  const completedStages = site.stages.filter(s => s.status === 'completed').length
  const totalStages = site.stages.length
  const progress = Math.round((completedStages / totalStages) * 100)
  const currentStage = PIPELINE_STAGE_DEFS.find(d => d.id === site.currentStageId)
  const hasBlocker = site.stages.some(s => s.status === 'blocked')
  const status = statusConfig[site.status]
  const daysActive = Math.floor(
    (Date.now() - new Date(site.createdAt).getTime()) / 86400000
  )

  return (
    <Link href={`/sites/${site.id}`}>
      <div className={clsx(
        'bg-white rounded-xl border p-5 hover:shadow-md transition-all cursor-pointer group',
        hasBlocker ? 'border-red-200 hover:border-red-300' : 'border-slate-200 hover:border-violet-300'
      )}>
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 text-sm group-hover:text-violet-700 transition-colors truncate">
              {site.name}
            </h3>
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{site.location}</span>
            </div>
          </div>
          <span className={clsx('ml-2 flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full', status.bg, status.text)}>
            <span className={clsx('w-1.5 h-1.5 rounded-full', status.dot)} />
            {status.label}
          </span>
        </div>

        {/* Blocker alert */}
        {hasBlocker && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 rounded-lg px-2.5 py-1.5 mb-3">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              {site.stages.find(s => s.status === 'blocked')?.blockerReason || 'Stage blocked'}
            </span>
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>{completedStages}/{totalStages} stages</span>
            <span className="font-medium text-slate-600">{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all', hasBlocker ? 'bg-red-400' : 'bg-violet-500')}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Current stage */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400">Now:</span>
          <span className="font-medium text-violet-700 truncate">
            {currentStage?.icon} {currentStage?.name}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <User className="w-3 h-3" />
            <span>{site.assignedTo || 'Unassigned'}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{daysActive}d active</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
