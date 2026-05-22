'use client'
import { useState, useEffect } from 'react'
import { Site, PipelineStage, StageNote } from './types'
import { MOCK_SITES } from './mockData'

const STORAGE_KEY = 'swish_tracker_sites'

export function useSites() {
  const [sites, setSites] = useState<Site[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        setSites(JSON.parse(stored))
      } else {
        setSites(MOCK_SITES)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_SITES))
      }
    } catch {
      setSites(MOCK_SITES)
    }
  }, [])

  function persist(updated: Site[]) {
    setSites(updated)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch {}
  }

  function addSite(site: Site) {
    persist([...sites, site])
  }

  function updateStage(siteId: string, stageId: string, patch: Partial<PipelineStage>) {
    persist(sites.map(s => s.id !== siteId ? s : {
      ...s,
      updatedAt: new Date().toISOString(),
      stages: s.stages.map(st => st.id !== stageId ? st : { ...st, ...patch }),
    }))
  }

  function addNote(siteId: string, stageId: string, note: StageNote) {
    persist(sites.map(s => s.id !== siteId ? s : {
      ...s,
      updatedAt: new Date().toISOString(),
      stages: s.stages.map(st => st.id !== stageId ? st : {
        ...st,
        notes: [...st.notes, note],
      }),
    }))
  }

  function updateSite(siteId: string, patch: Partial<Site>) {
    persist(sites.map(s => s.id !== siteId ? s : {
      ...s, ...patch, updatedAt: new Date().toISOString(),
    }))
  }

  function resetToDemo() {
    persist(MOCK_SITES)
  }

  return { sites, addSite, updateStage, addNote, updateSite, resetToDemo }
}
