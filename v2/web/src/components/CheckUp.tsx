/** Check-Up bar at the top of every page (FinP4l style): plan status with counts; open it to see every issue, warning,
 *  suggestion and on-track item as a tile. Click a tile to go where you fix it; "Try" opens the decision playground with
 *  a decision that usually helps. */
import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, ChevronDown, ChevronUp, AlertOctagon, AlertTriangle, Lightbulb, CheckCircle2, Sparkles, EyeOff, Loader2 } from 'lucide-react'
import { usePlan } from '../lib/store'
import { buildCheckup, checkupStatus, hiddenIds, setHidden, useHealth, type CheckItem, type Tone } from '../lib/checkup'
import { DEF } from '../lib/whatifs'
import { clsx } from '../lib/format'

const GROUPS: { tone: Tone; label: string; icon: any; cls: string; dot: string }[] = [
  { tone: 'issue', label: 'Issues', icon: AlertOctagon, cls: 'border-bad/30 bg-bad/[.06] text-bad', dot: 'bg-bad' },
  { tone: 'warning', label: 'Warnings', icon: AlertTriangle, cls: 'border-warn/35 bg-warn/[.07] text-[rgb(var(--warn))]', dot: 'bg-warn' },
  { tone: 'suggestion', label: 'Suggestions', icon: Lightbulb, cls: 'border-accent/25 bg-accentSoft/50 text-accent', dot: 'bg-accent' },
  { tone: 'ok', label: 'On track', icon: CheckCircle2, cls: 'border-good/30 bg-good/[.06] text-good', dot: 'bg-good' },
]

export function CheckUp() {
  const { plan, proj, mc, ck } = usePlan()
  const health = useHealth(plan)
  const nav = useNavigate()
  const [open, setOpen] = useState(() => { try { return localStorage.getItem('fp_checkup_open') === '1' } catch { return false } })
  useEffect(() => { try { localStorage.setItem('fp_checkup_open', open ? '1' : '0') } catch { /* */ } }, [open])
  const [hidden, setHid] = useState<string[]>(hiddenIds)
  const [showHidden, setShowHidden] = useState(false)
  const all = useMemo(() => buildCheckup(plan, proj, mc, health, ck), [plan, proj, mc, health, ck])
  const items = all.filter(i => showHidden || !hidden.includes(i.id))
  if (!proj) return null
  const st = checkupStatus(items.filter(i => !hidden.includes(i.id)))
  const count = (t: Tone) => items.filter(i => i.tone === t && !hidden.includes(i.id)).length
  const top = items.find(i => i.tone === 'issue') || items.find(i => i.tone === 'warning') || items.find(i => i.tone === 'suggestion')
  const go = (i: CheckItem) => { if (i.to) nav(i.to) }
  const tryIt = (i: CheckItem) => nav(`/decisions?add=${i.whatif}`)
  const hide = (i: CheckItem) => { const n = hidden.includes(i.id) ? hidden.filter(x => x !== i.id) : [...hidden, i.id]; setHid(n); setHidden(n) }

  return (
    <section className="mb-5 rounded-xl border border-line bg-surface shadow-card" aria-label="Plan check-up">
      <button onClick={() => setOpen(!open)} className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-left">
        <ClipboardCheck size={17} className="text-ink2" />
        <span className="font-semibold text-[14.5px]">Check-up</span>
        <span className={clsx('text-[12px] font-semibold rounded-md px-2 h-6 inline-flex items-center',
          st.tone === 'bad' ? 'bg-bad/10 text-bad' : st.tone === 'warn' ? 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300' : 'bg-good/10 text-good')}>{st.label}</span>
        <span className="text-[12.5px] text-muted flex items-center gap-2.5">
          {GROUPS.map(g => count(g.tone) > 0 && <span key={g.tone} className="inline-flex items-center gap-1"><span className={clsx('w-1.5 h-1.5 rounded-full', g.dot)} />{count(g.tone)} {g.label.toLowerCase()}</span>)}
          {!health && <span className="inline-flex items-center gap-1"><Loader2 size={12} className="animate-spin" />checking</span>}
        </span>
        {!open && top && <span className="hidden md:block flex-1 min-w-0 truncate text-[13px] text-ink2 text-right">{top.title}</span>}
        <span className={clsx('text-muted', open ? '' : 'md:ml-0 ml-auto')}>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-line pt-3">
          {GROUPS.map(g => {
            const list = items.filter(i => i.tone === g.tone)
            if (!list.length) return null
            return (
              <div key={g.tone}>
                <div className="flex items-center gap-1.5 mb-1.5 text-[11px] font-bold tracking-wider uppercase text-muted">
                  <span className={clsx('w-1.5 h-1.5 rounded-full', g.dot)} />{g.label}<span className="font-semibold">{list.length}</span></div>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
                  {list.map(i => (
                    <div key={i.id} className={clsx('group relative rounded-lg border px-3 py-2', g.cls, hidden.includes(i.id) && 'opacity-50')}>
                      <button onClick={() => go(i)} title={i.detail} className="w-full text-left flex items-start gap-2 pr-5">
                        <g.icon size={14} className="mt-0.5 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-[13px] font-medium text-ink leading-snug">{i.title}</span>
                          <span className="block text-[12px] text-ink2 leading-snug mt-0.5 line-clamp-2">{i.detail}</span>
                        </span>
                      </button>
                      {(i.whatif || i.action) && <div className="flex gap-1.5 mt-1.5 pl-[22px]">
                        {i.to && <button onClick={() => go(i)} className="text-[12px] font-semibold underline-offset-2 hover:underline">{i.action || 'Fix'}</button>}
                        {i.whatif && DEF[i.whatif] && <button onClick={() => tryIt(i)} className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline underline-offset-2">
                          <Sparkles size={12} />Try “{DEF[i.whatif].label}”</button>}
                      </div>}
                      {g.tone !== 'issue' && <button onClick={() => hide(i)} title={hidden.includes(i.id) ? 'Show this again' : 'Hide this'} aria-label="Hide"
                        className="absolute right-1.5 top-1.5 p-1 rounded text-muted opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-black/5"><EyeOff size={12} /></button>}
                    </div>))}
                </div>
              </div>)
          })}
          <div className="flex items-center gap-3 text-[12px] text-muted pt-1">
            <span>Checked against your plan every time it changes.</span>
            {hidden.length > 0 && <button onClick={() => setShowHidden(!showHidden)} className="underline">{showHidden ? 'Hide' : 'Show'} {hidden.length} hidden</button>}
            <button onClick={() => nav('/checkins')} className="ml-auto text-accent font-medium hover:underline">Make it a habit: check in every month →</button>
          </div>
        </div>)}
    </section>
  )
}
