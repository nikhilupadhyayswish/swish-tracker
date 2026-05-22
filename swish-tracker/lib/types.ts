export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'blocked' | 'skipped'

export type SiteStatus = 'active' | 'on_hold' | 'completed' | 'dropped'

export interface StageNote {
  id: string
  author: string
  text: string
  timestamp: string
  source: 'manual' | 'whatsapp' | 'upload'
}

export interface PipelineStage {
  id: string
  name: string
  status: StageStatus
  startedAt?: string
  completedAt?: string
  daysInStage?: number
  delayDays?: number
  notes: StageNote[]
  documents?: string[]
  blockerReason?: string
}

export interface Site {
  id: string
  name: string
  location: string
  city: 'Noida' | 'Gurgaon' | 'Delhi' | 'Other'
  area: string
  status: SiteStatus
  currentStageId: string
  stages: PipelineStage[]
  landlordName?: string
  landlordContact?: string
  propertyType?: string
  carpetArea?: number
  rentPerMonth?: number
  createdAt: string
  updatedAt: string
  assignedTo?: string
  tags?: string[]
}

export interface DashboardMetrics {
  totalSites: number
  activeSites: number
  completedSites: number
  onHoldSites: number
  avgDaysPerStage: Record<string, number>
  bottleneckStage: string
  sitesGoingLiveThisMonth: number
}

export const PIPELINE_STAGE_DEFS = [
  { id: 'scoping',              name: 'Site Scoping',              color: '#6366f1', icon: '🔍' },
  { id: 'form_filling',         name: 'Property Form Filling',     color: '#8b5cf6', icon: '📋' },
  { id: 'site_feasibility',     name: 'Site Feasibility Report',   color: '#a855f7', icon: '📊' },
  { id: 'network_design',       name: 'Network Design Approval',   color: '#d946ef', icon: '🌐' },
  { id: 'last_mile',            name: 'Last Mile Approval',        color: '#ec4899', icon: '📡' },
  { id: 'design_approval',      name: 'Design Approval',           color: '#f43f5e', icon: '✏️' },
  { id: 'kitchen_ops',          name: 'Kitchen Ops Approval',      color: '#ef4444', icon: '🍳' },
  { id: 'design_layout',        name: 'Design Layout',             color: '#f97316', icon: '📐' },
  { id: 'loi',                  name: 'LOI Signed',                color: '#f59e0b', icon: '📄' },
  { id: 'documents',            name: 'Document Collection',       color: '#eab308', icon: '🗂️' },
  { id: 'legal_review',         name: 'Legal Review',              color: '#84cc16', icon: '⚖️' },
  { id: 'agreement_draft',      name: 'Agreement Draft',           color: '#22c55e', icon: '📝' },
  { id: 'agreement_landlord',   name: 'Sent to Landlord',          color: '#10b981', icon: '📨' },
  { id: 'landlord_comments',    name: 'Landlord Comments',         color: '#14b8a6', icon: '💬' },
  { id: 'agreement_signed',     name: 'Agreement Signed',          color: '#06b6d4', icon: '✅' },
  { id: 'go_live',              name: 'Kitchen Go-Live',           color: '#3b82f6', icon: '🚀' },
]
