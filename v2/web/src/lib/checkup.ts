/** Check-Up (FinP4l style): everything worth knowing about the plan right now, sorted into
 *  issues, warnings, suggestions and on-track items. Each one says where to fix it (a page) and, where a
 *  decision would help, which what-if to try in the decision playground. Built from the dashboard alerts,
 *  the server's plan-health checks (engine/finplan/health.py), plan completion and a few product nudges. */
import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { buildAlerts, planCompletion } from '../pages/Dashboard'

export type Tone = 'issue' | 'warning' | 'suggestion' | 'ok'
export interface CheckItem { id: string; tone: Tone; title: string; detail: string; to?: string; whatif?: string; action?: string }

// ── plan-health results, shared by the Check-Up bar and the Dashboard's Plan score (one server call per plan change) ──
let cacheKey = '', cacheVal: any = null, inflight: Promise<any> | null = null, inflightKey = ''
const listeners = new Set<(v: any) => void>()
export function useHealth(plan: any): any {
  const [res, setRes] = useState<any>(cacheVal)
  const key = JSON.stringify(plan)
  const seq = useRef(0)
  useEffect(() => {
    const l = (v: any) => setRes(v)
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [])
  useEffect(() => {
    if (key === cacheKey) { setRes(cacheVal); return }
    const s = ++seq.current
    const t = setTimeout(() => {
      if (inflightKey !== key) { inflightKey = key; inflight = api.planHealth(plan) }
      inflight!.then(r => { if (inflightKey === key) { cacheKey = key; cacheVal = r; listeners.forEach(f => f(r)) } if (s === seq.current) setRes(r) }).catch(() => {})
    }, 1000)
    return () => clearTimeout(t)
  }, [key])
  return res
}

// health check id -> a decision that usually helps
const HEALTH_WHATIF: Record<string, string> = {
  success: 'spend_less', withdrawal: 'work_longer', savings_rate: 'spend_less', housing: 'move_down', emergency: 'cut_subs',
}

export function buildCheckup(plan: any, proj: any, mc: any, health: any, ck: any): CheckItem[] {
  const out: CheckItem[] = []
  if (!proj) return out
  const seen = new Set<string>()
  const push = (i: CheckItem) => { if (!seen.has(i.id)) { seen.add(i.id); out.push(i) } }

  // 1. plan-health checks
  for (const h of health?.items || []) {
    const tone: Tone = h.status === 'bad' ? 'issue' : h.status === 'ok' ? 'warning' : 'ok'
    const title = tone === 'ok' ? `${h.label}: ${h.value}` : `${h.label}: ${h.value}`
    push({ id: `h_${h.id}`, tone, title, detail: h.detail, to: h.to, whatif: tone !== 'ok' ? HEALTH_WHATIF[h.id] : undefined })
  }
  const hasSuccess = (health?.items || []).some((h: any) => h.id === 'success')

  // 2. projection alerts
  for (const a of buildAlerts(proj, mc, plan)) {
    if (a.tone === 'info') continue
    if (hasSuccess && a.title.startsWith('Plan succeeds')) continue
    const tone: Tone = a.tone === 'bad' ? 'issue' : a.tone === 'warn' ? 'warning' : 'ok'
    const to = /Tax planning/.test(a.detail) ? '/taxes' : /Loans/.test(a.detail) ? '/spending' : /Goals/.test(a.detail) ? '/goals'
      : /Who owns what/.test(a.detail) ? '/ownership' : /down payment|buy/i.test(a.title) ? '/homes' : /Housing/.test(a.title) ? '/homes'
      : /Healthcare/.test(a.title) ? '/healthcare' : /cash flow/.test(a.title) ? '/spending' : '/projections'
    const whatif = /run out/.test(a.title) ? 'work_longer' : /cash flow/.test(a.title) ? 'spend_less' : undefined
    push({ id: `a_${a.title.replace(/\d[\d,.$%]*/g, '#')}`, tone, title: a.title, detail: a.detail, to, whatif: tone === 'ok' ? undefined : whatif })
  }

  // 3. missing pieces of the plan
  for (const m of planCompletion(plan).missing)
    push({ id: `m_${m.label}`, tone: 'suggestion', title: m.label, detail: 'A missing piece makes every number less reliable.', to: m.to, action: 'Add it' })

  // 4. habits and features worth using
  if (!(plan.goals || []).length) push({ id: 's_goals', tone: 'suggestion', title: 'Set a goal', detail: 'Work optional by 55, an emergency fund, college funded… each goal shows progress and its chance of happening.', to: '/goals', action: 'Set one' })
  if (ck?.due) push({ id: 's_ck_due', tone: 'warning', title: 'A check-in is due', detail: 'Update your balances so the plan keeps matching real life (about 5 minutes).', to: '/checkins', action: 'Check in' })
  else if (!(ck?.history || ck?.checkins || []).length) push({ id: 's_ck', tone: 'suggestion', title: 'Do your first check-in', detail: 'Record today’s balances. Regular check-ins show whether you are ahead of or behind the plan.', to: '/checkins', action: 'Check in' })
  if (!(plan.whatifs || []).length) push({ id: 's_play', tone: 'suggestion', title: 'Try a decision in the playground', detail: 'Retire early, take a sabbatical, buy a rental… see what it does before you decide.', to: '/decisions', action: 'Open' })
  const sr = mc?.success_rate
  if (sr != null && sr >= 0.92 && !(plan.whatifs || []).some((w: any) => w.key === 'retire_earlier'))
    push({ id: 's_earlier', tone: 'suggestion', title: `${Math.round(sr * 100)}% chance of success: you may be able to retire earlier`, detail: 'Find the earliest retirement year that still never runs out of money.', to: '/decisions', whatif: 'retire_earlier', action: 'Find out' })
  if (sr != null && sr >= 0.92) push({ id: 's_spend', tone: 'suggestion', title: 'You have room to spend more', detail: 'The Safe spending card shows how much more you could spend and still keep your odds.', to: '/', action: 'See how much' })

  const order: Record<Tone, number> = { issue: 0, warning: 1, suggestion: 2, ok: 3 }
  return out.sort((a, b) => order[a.tone] - order[b.tone])
}

export function checkupStatus(items: CheckItem[]): { label: string; tone: 'bad' | 'warn' | 'good' } {
  const n = (t: Tone) => items.filter(i => i.tone === t).length
  if (n('issue')) return { label: 'At risk', tone: 'bad' }
  if (n('warning')) return { label: 'Needs work', tone: 'warn' }
  return { label: 'On track', tone: 'good' }
}

// per-viewer "hide this" for suggestions
const HKEY = 'fp_checkup_hidden'
export function hiddenIds(): string[] { try { return JSON.parse(localStorage.getItem(HKEY) || '[]') } catch { return [] } }
export function setHidden(ids: string[]) { try { localStorage.setItem(HKEY, JSON.stringify(ids)) } catch { /* */ } }
