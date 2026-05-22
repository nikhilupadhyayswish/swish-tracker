'use client'
import Navbar from '@/components/Navbar'
import { MessageSquare, Smartphone, Server, Zap, AlertCircle, ExternalLink, CheckCircle2 } from 'lucide-react'

const steps = [
  { n: 1, title: 'Install the WhatsApp Bridge server', desc: 'A small Node.js server runs on your laptop or a ₹500/mo VPS. It uses whatsapp-web.js to connect to your WhatsApp account — same as WhatsApp Web.' },
  { n: 2, title: 'Scan QR code once', desc: 'Open the bridge server URL, scan the QR code with your phone (just like WhatsApp Web). Session is saved — no need to scan again.' },
  { n: 3, title: 'Select which groups to watch', desc: 'Choose your expansion group chats. The bridge will forward new messages to this dashboard in real time.' },
  { n: 4, title: 'Dashboard auto-updates', desc: 'New messages mentioning site names, stage keywords, or approvals are automatically parsed and shown here as pending updates. One click to apply.' },
]

export default function WhatsAppPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-emerald-50 rounded-2xl mb-4">
            <MessageSquare className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Live WhatsApp Tracker</h1>
          <p className="text-slate-500 mt-2 max-w-lg mx-auto">
            Connect your WhatsApp groups so the dashboard auto-detects site updates from your daily group chats — no manual data entry.
          </p>
        </div>

        {/* Status banner */}
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-8">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div className="text-sm text-amber-700">
            <span className="font-medium">Phase 2 feature</span> — the live WhatsApp bridge requires a one-time server setup. The guide below walks you through it step by step.
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <h2 className="font-semibold text-slate-800 mb-5">How the live integration works</h2>
          <div className="space-y-5">
            {steps.map(({ n, title, desc }) => (
              <div key={n} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {n}
                </div>
                <div>
                  <p className="font-medium text-slate-800 text-sm">{title}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Architecture diagram */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">Architecture</h2>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {[
              { icon: Smartphone, label: 'Your WhatsApp', sub: 'personal account' },
              { arrow: true },
              { icon: Server,     label: 'Bridge Server', sub: 'whatsapp-web.js', highlight: true },
              { arrow: true },
              { icon: Zap,        label: 'This Dashboard', sub: 'real-time updates' },
            ].map((item, i) => 'arrow' in item ? (
              <div key={i} className="text-slate-300 text-lg font-light">→</div>
            ) : (
              <div key={i} className={`flex flex-col items-center gap-2 px-4 py-3 rounded-xl border ${item.highlight ? 'border-violet-200 bg-violet-50' : 'border-slate-200 bg-slate-50'}`}>
                <item.icon className={`w-6 h-6 ${item.highlight ? 'text-violet-500' : 'text-slate-400'}`} />
                <div className="text-center">
                  <p className={`text-xs font-medium ${item.highlight ? 'text-violet-700' : 'text-slate-600'}`}>{item.label}</p>
                  <p className="text-[10px] text-slate-400">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What gets auto-detected */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">What gets auto-detected from chats</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              'Site name mentions (Sector 62, Cyber Hub…)',
              'Stage keywords (LOI signed, agreement sent…)',
              'Landlord updates & approvals',
              'Delay flags & blockers',
              'Document submission confirmations',
              'Legal team feedback',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-violet-600 rounded-2xl p-6 text-white text-center">
          <h2 className="font-bold text-lg mb-2">Ready to set this up?</h2>
          <p className="text-violet-200 text-sm mb-4">Share this dashboard link with your developer, or follow the setup guide yourself — estimated setup time is ~30 minutes.</p>
          <a
            href="https://github.com/pedroslopez/whatsapp-web.js"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-violet-700 font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-violet-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> View whatsapp-web.js docs
          </a>
          <p className="text-violet-300 text-xs mt-4">In the meantime, use the Upload tab to parse exported WhatsApp chats.</p>
        </div>
      </main>
    </div>
  )
}
