'use client'
import { useState, useMemo } from 'react'
import { useSites } from '@/lib/store'
import { PIPELINE_STAGE_DEFS } from '@/lib/types'
import SiteCard from '@/components/SiteCard'
import MetricCard from '@/components/MetricCard'
import Navbar from '@/components/Navbar'
import AddSiteModal from '@/components/AddSiteModal'
import {
  Building2, CheckCircle2, PauseCircle, AlertTriangle, Plus, Search, Filter
} from 'lucide-react'
import clsx from 'clsx'

const CITIES = ['All', 'Noida', 'Gurgaon', 'Delhi', 'Other'] as const
const STATUSES = ['All', 'active', 'on_hold', 'completed', 'dropped'] as const

export default function DashboardPage() {
  const { sites } = useSites()
  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [showAdd, setShowAdd] = useState(false)

  const metrics = useMemo(() => {
    const active = sites.filter(s => s.status === 'active').length
    const completed = sites.filter(s => s.status === 'completed').length
    const onHold = sites.filter(s => s.status === 'on_hold').length
    const blocked = sites.filter(s => s.stages.some(st => st.status === 'blocked')).length

    // Find bottleneck stage (most sites stuck in it)
    const stageCounts: Record<string, number> = {}
    sites.forEach(s => { stageCounts[s.currentStageId] = (stageCounts[s.currentStageId] || 0) + 1 })
    const bottleneck = Object.entries(stageCounts).sort((a, b) => b[1] - a[1])[0]
    const bottleneckName = PIPELINE_STAGE_DEFS.find(d => d.id === bottleneck?.[0])?.name || '-'

    return { total: sites.length, active, completed, onHold, blocked, bottleneckName }
  }, [sites])

  const filtered = useMemo(() =>
    sites.filter(s => {
      if (search && !s.name.toLowerCase().includes(search.toLowerCase()) &&
          !s.location.toLowerCase().includes(search.toLowerCase())) return false
      if (cityFilter !== 'All' && s.city !== cityFilter) return false
      if (statusFilter !== 'All' && s.status !== statusFilter) return false
      return true
    }),
    [sites, search, cityFilter, statusFilter]
  )

  // Pipeline funnel data
  const stageFunnel = useMemo(() =>
    PIPELINE_STAGE_DEFS.map(def => ({
      ...def,
      count: sites.filter(s => s.currentStageId === def.id).length,
    })).filter(s => s.count > 0),
    [sites]
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Expansion Pipeline</h1>
            <p className="text-sm text-slate-500 mt-0.5">Track all kitchen sites across cities</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Site
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <MetricCard label="Total Sites"   value={metrics.total}     icon={Building2}      color="violet" sub="all tracked sites" />
          <MetricCard label="Active"        value={metrics.active}    icon={CheckCircle2}   color="emerald" sub="in pipeline" />
          <MetricCard label="On Hold"       value={metrics.onHold}    icon={PauseCircle}    color="amber" sub="paused sites" />
          <MetricCard label="Blocked"       value={metrics.blocked}   icon={AlertTriangle}  color="red" sub={`bottleneck: ${metrics.bottleneckName}`} />
        </div>

        {/* Pipeline funnel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Pipeline Overview — where sites are now</h2>
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 min-w-max">
              {PIPELINE_STAGE_DEFS.map((def, i) => {
                const count = sites.filter(s => s.currentStageId === def.id).length
                return (
                  <div key={def.id} className="flex flex-col items-center gap-1.5 w-16">
                    <div
                      className="w-full rounded-lg flex items-center justify-center text-white text-xs font-bold transition-all"
                      style={{
                        backgroundColor: count > 0 ? def.color : '#e2e8f0',
                        height: count > 0 ? `${Math.max(32, count * 28)}px` : '28px',
                        color: count > 0 ? 'white' : '#94a3b8',
                      }}
                    >
                      {count > 0 ? count : ''}
                    </div>
                    <span className="text-[9px] text-slate-400 text-center leading-tight">{def.name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search sites..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {CITIES.map(c => (
              <button key={c} onClick={() => setCityFilter(c)}
                className={clsx('text-xs px-3 py-1.5 rounded-full border transition-colors',
                  cityFilter === c ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-500 border-slate-200 hover:border-violet-300')}>
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {['All','active','on_hold'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={clsx('text-xs px-3 py-1.5 rounded-full border transition-colors capitalize',
                  statusFilter === s ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-500 border-slate-200 hover:border-violet-300')}>
                {s === 'on_hold' ? 'On Hold' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Sites grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(site => <SiteCard key={site.id} site={site} />)}
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-16 text-slate-400">
              <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No sites match your filters</p>
            </div>
          )}
        </div>
      </main>
      {showAdd && <AddSiteModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}
