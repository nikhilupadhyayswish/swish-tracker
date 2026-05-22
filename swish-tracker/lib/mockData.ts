import { Site, PIPELINE_STAGE_DEFS } from './types'

function makeStages(completedUpTo: number, blockedAt?: number) {
  return PIPELINE_STAGE_DEFS.map((def, i) => ({
    id: def.id,
    name: def.name,
    status:
      i < completedUpTo
        ? 'completed'
        : i === completedUpTo && blockedAt === i
        ? 'blocked'
        : i === completedUpTo
        ? 'in_progress'
        : 'pending',
    startedAt:
      i <= completedUpTo
        ? new Date(Date.now() - (completedUpTo - i + 1) * 5 * 86400000).toISOString()
        : undefined,
    completedAt:
      i < completedUpTo
        ? new Date(Date.now() - (completedUpTo - i) * 5 * 86400000).toISOString()
        : undefined,
    daysInStage: i < completedUpTo ? Math.floor(3 + Math.random() * 12) : undefined,
    delayDays: i === 3 || i === 6 ? Math.floor(3 + Math.random() * 7) : undefined,
    notes:
      i === completedUpTo
        ? [
            {
              id: `n-${def.id}-1`,
              author: 'Nikhil',
              text: `Currently working on ${def.name}. Waiting for confirmation from the team.`,
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              source: 'whatsapp' as const,
            },
          ]
        : [],
    documents: i < completedUpTo ? [`${def.id}_doc.pdf`] : [],
    blockerReason: blockedAt === i ? 'Awaiting landlord response on revised terms' : undefined,
  }))
}

export const MOCK_SITES: Site[] = [
  {
    id: 'site-001',
    name: 'Sector 62 Cloud Kitchen',
    location: 'Sector 62, Noida',
    city: 'Noida',
    area: 'Sector 62',
    status: 'active',
    currentStageId: 'landlord_comments',
    stages: makeStages(13, 13),
    landlordName: 'Ramesh Gupta',
    landlordContact: '+91 98765 43210',
    propertyType: 'Commercial Ground Floor',
    carpetArea: 1200,
    rentPerMonth: 85000,
    createdAt: '2024-11-10T10:00:00Z',
    updatedAt: new Date().toISOString(),
    assignedTo: 'Nikhil',
    tags: ['priority', 'near-agreement'],
  },
  {
    id: 'site-002',
    name: 'Cyber Hub Dark Kitchen',
    location: 'Cyber Hub, Gurgaon',
    city: 'Gurgaon',
    area: 'Cyber Hub',
    status: 'active',
    currentStageId: 'kitchen_ops',
    stages: makeStages(6),
    landlordName: 'Sunita Sharma',
    landlordContact: '+91 97654 32109',
    propertyType: 'Mall Basement Unit',
    carpetArea: 950,
    rentPerMonth: 110000,
    createdAt: '2024-12-01T10:00:00Z',
    updatedAt: new Date().toISOString(),
    assignedTo: 'Priya',
    tags: ['premium-location'],
  },
  {
    id: 'site-003',
    name: 'North Campus DU Kitchen',
    location: 'North Campus, Delhi University',
    city: 'Delhi',
    area: 'North Campus',
    status: 'active',
    currentStageId: 'legal_review',
    stages: makeStages(10),
    landlordName: 'Vikram Malhotra',
    landlordContact: '+91 96543 21098',
    propertyType: 'Ground Floor Shop',
    carpetArea: 800,
    rentPerMonth: 70000,
    createdAt: '2024-10-15T10:00:00Z',
    updatedAt: new Date().toISOString(),
    assignedTo: 'Rahul',
    tags: ['student-area'],
  },
  {
    id: 'site-004',
    name: 'Sector 18 Express Kitchen',
    location: 'Sector 18, Noida',
    city: 'Noida',
    area: 'Sector 18',
    status: 'on_hold',
    currentStageId: 'network_design',
    stages: makeStages(3, 3),
    landlordName: 'Ajay Verma',
    landlordContact: '+91 95432 10987',
    propertyType: 'First Floor Commercial',
    carpetArea: 1100,
    rentPerMonth: 78000,
    createdAt: '2025-01-20T10:00:00Z',
    updatedAt: new Date().toISOString(),
    assignedTo: 'Nikhil',
    tags: ['blocked', 'high-footfall'],
  },
  {
    id: 'site-005',
    name: 'Connaught Place Kitchen',
    location: 'CP Inner Circle, Delhi',
    city: 'Delhi',
    area: 'Connaught Place',
    status: 'active',
    currentStageId: 'form_filling',
    stages: makeStages(1),
    landlordName: 'Meera Joshi',
    landlordContact: '+91 94321 09876',
    propertyType: 'Basement Commercial',
    carpetArea: 650,
    rentPerMonth: 130000,
    createdAt: '2025-03-01T10:00:00Z',
    updatedAt: new Date().toISOString(),
    assignedTo: 'Priya',
    tags: ['new', 'premium'],
  },
]
