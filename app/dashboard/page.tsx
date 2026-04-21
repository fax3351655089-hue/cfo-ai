'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Gruppo = { id: string; nome: string; descrizione: string }
type Azienda = { id: string; nome: string; settore: string; gruppo_id: string | null }

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [gruppi, setGruppi] = useState<Gruppo[]>([])
  const [aziende, setAziende] = useState<Azienda[]>([])
  const [sezione, setSezione] = useState<'panoramica' | 'gruppi' | 'standalone'>('panoramica')
  const [showFormGruppo, setShowFormGruppo] = useState(false)
  const [showFormAzienda, setShowFormAzienda] = useState(false)
  const [nomeGruppo, setNomeGruppo] = useState('')
  const [descGruppo, setDescGruppo] = useState('')
  const [nomeAzienda, setNomeAzienda] = useState('')
  const [settoreAzienda, setSettoreAzienda] = useState('')
  const [gruppoAzienda, setGruppoAzienda] = useState<string>('standalone')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { window.location.href = '/'; return }
      setUser(user)
      const { data: g } = await supabase.from('gruppi').select('*')
      const { data: a } = await supabase.from('aziende').select('*')
      setGruppi(g || [])
      setAziende(a || [])
      setLoading(false)
    }
    init()
  }, [])

  async function aggiungiGruppo() {
    if (!nomeGruppo) return
    const { data } = await supabase.from('gruppi').insert({
      nome: nomeGruppo, descrizione: descGruppo, user_id: user.id
    }).select()
    if (data) setGruppi([...gruppi, ...data])
    setNomeGruppo(''); setDescGruppo(''); setShowFormGruppo(false)
  }

  async function aggiungiAzienda() {
    if (!nomeAzienda) return
    const { data } = await supabase.from('aziende').insert({
      nome: nomeAzienda,
      settore: settoreAzienda,
      gruppo_id: gruppoAzienda === 'standalone' ? null : gruppoAzienda,
      user_id: user.id
    }).select()
    if (data) setAziende([...aziende, ...data])
    setNomeAzienda(''); setSettoreAzienda(''); setGruppoAzienda('standalone'); setShowFormAzienda(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const standalone = aziende.filter(a => !a.gruppo_id)

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0f1117', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#6b7280' }}>Caricamento...</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f1117', fontFamily: 'system-ui, sans-serif' }}>

      {/* SIDEBAR */}
      <div style={{ width: 220, background: '#161822', borderRight: '0.5px solid #2a2d3a', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '20px 16px 16px', borderBottom: '0.5px solid #2a2d3a' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>CFO AI</div>
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>Hyndaco S.r.l.</div>
        </div>

        <div style={{ padding: '16px 0 8px' }}>
          <div style={{ padding: '0 16px 6px', fontSize: 10, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Principale</div>
          {[
            { id: 'panoramica', label: 'Panoramica gruppo' },
            { id: 'gruppi', label: 'I miei gruppi' },
            { id: 'standalone', label: 'Aziende standalone' },
          ].map(item => (
            <div key={item.id} onClick={() => setSezione(item.id as any)}
              style={{ padding: '8px 16px', fontSize: 13, color: sezione === item.id ? '#fff' : '#9ca3af', cursor: 'pointer', background: sezione === item.id ? '#1e2030' : 'transparent', borderLeft: sezione === item.id ? '2px solid #4f8ef7' : '2px solid transparent' }}>
              {item.label}
            </div>
          ))}
        </div>

        <div style={{ height: '0.5px', background: '#2a2d3a', margin: '8px 0' }} />

        <div style={{ padding: '0 0 8px' }}>
          <div style={{ padding: '8px 16px 6px', fontSize: 10, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Gruppi</div>
          {gruppi.map((g, i) => (
            <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', fontSize: 12, color: '#6b7280', cursor: 'pointer' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: ['#4f8ef7','#34d399','#a78bfa','#fb923c'][i % 4], flexShrink: 0 }} />
              {g.nome}
            </div>
          ))}
          <div onClick={() => setShowFormGruppo(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', fontSize: 12, color: '#4b5563', cursor: 'pointer' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4b5563', flexShrink: 0 }} />
            + Nuovo gruppo
          </div>
        </div>

        <div style={{ marginTop: 'auto', padding: '16px', borderTop: '0.5px solid #2a2d3a' }}>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          <div onClick={logout} style={{ fontSize: 12, color: '#f87171', cursor: 'pointer' }}>Esci</div>
        </div>
      </div>

      {/* CONTENUTO PRINCIPALE */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* TOPBAR */}
        <div style={{ height: 52, background: '#161822', borderBottom: '0.5px solid #2a2d3a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', flexShrink: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>
            {sezione === 'panoramica' ? 'Panoramica gruppo' : sezione === 'gruppi' ? 'I miei gruppi' : 'Aziende standalone'}
          </div>
          <button onClick={() => setShowFormAzienda(true)}
            style={{ background: '#4f8ef7', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
            + Aggiungi azienda
          </button>
        </div>

        {/* BODY */}
        <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>

          {/* PANORAMICA */}
          {sezione === 'panoramica' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Gruppi attivi', value: gruppi.length, color: '#4f8ef7' },
                  { label: 'Aziende totali', value: aziende.length, color: '#34d399' },
                  { label: 'Standalone', value: standalone.length, color: '#a78bfa' },
                  { label: 'In gruppo', value: aziende.length - standalone.length, color: '#fb923c' },
                ].map(k => (
                  <div key={k.label} style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 16 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 6 }}>{k.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: k.color }}>{k.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: 13, fontWeight: 500, color: '#fff', marginBottom: 12 }}>Tutti i gruppi</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {gruppi.map((g, i) => {
                  const aziendeGruppo = aziende.filter(a => a.gruppo_id === g.id)
                  return (
                    <div key={g.id} style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 16, cursor: 'pointer' }}
                      onClick={() => setSezione('gruppi')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: ['#1a3a6b','#064e3b','#3b0764','#7c2d12'][i % 4], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: ['#4f8ef7','#34d399','#a78bfa','#fb923c'][i % 4] }}>
                          {g.nome.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#fff' }}>{g.nome}</div>
                          <div style={{ fontSize: 11, color: '#6b7280' }}>{aziendeGruppo.length} aziende</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {aziendeGruppo.map(a => (
                          <span key={a.id} style={{ background: '#1e2030', color: '#9ca3af', fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>{a.nome}</span>
                        ))}
                        {aziendeGruppo.length === 0 && <span style={{ fontSize: 11, color: '#4b5563' }}>Nessuna azienda ancora</span>}
                      </div>
                    </div>
                  )
                })}
                {gruppi.length === 0 && (
                  <div style={{ gridColumn: '1/-1', background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 40, textAlign: 'center' }}>
                    <p style={{ color: '#4b5563', fontSize: 13 }}>Nessun gruppo ancora. Creane uno dal menu laterale.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* GRUPPI */}
          {sezione === 'gruppi' && (
            <div>
              {gruppi.map((g, i) => {
                const aziendeGruppo = aziende.filter(a => a.gruppo_id === g.id)
                return (
                  <div key={g.id} style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 20, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: ['#1a3a6b','#064e3b','#3b0764','#7c2d12'][i % 4], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: ['#4f8ef7','#34d399','#a78bfa','#fb923c'][i % 4] }}>
                          {g.nome.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{g.nome}</div>
                          <div style={{ fontSize: 11, color: '#6b7280' }}>{g.descrizione || 'Nessuna descrizione'}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button style={{ background: '#1e2030', color: '#9ca3af', border: '0.5px solid #2a2d3a', borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer' }}>Consolidato</button>
                        <button style={{ background: '#1e2030', color: '#9ca3af', border: '0.5px solid #2a2d3a', borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer' }}>Forecast</button>
                        <button style={{ background: '#1e2030', color: '#9ca3af', border: '0.5px solid #2a2d3a', borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer' }}>Report</button>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                      {aziendeGruppo.map(a => (
                        <div key={a.id} style={{ background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 8, padding: 12, cursor: 'pointer' }}>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#fff', marginBottom: 4 }}>{a.nome}</div>
                          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'capitalize' }}>{a.settore || 'N/D'}</div>
                          <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                            <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '2px 6px', borderRadius: 4, cursor: 'pointer' }}>Dati</span>
                            <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '2px 6px', borderRadius: 4, cursor: 'pointer' }}>Forecast</span>
                          </div>
                        </div>
                      ))}
                      {aziendeGruppo.length === 0 && (
                        <div style={{ gridColumn: '1/-1', fontSize: 12, color: '#4b5563', padding: '12px 0' }}>Nessuna azienda in questo gruppo.</div>
                      )}
                    </div>
                  </div>
                )
              })}
              {gruppi.length === 0 && (
                <div style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 40, textAlign: 'center' }}>
                  <p style={{ color: '#4b5563', fontSize: 13 }}>Nessun gruppo ancora. Creane uno dal menu laterale.</p>
                </div>
              )}
            </div>
          )}

          {/* STANDALONE */}
          {sezione === 'standalone' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {standalone.map(a => (
                  <div key={a.id} style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 16, cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: '#1e2030', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: '#a78bfa' }}>
                        {a.nome.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '2px 8px', borderRadius: 20, textTransform: 'capitalize' }}>{a.settore || 'N/D'}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#fff', marginBottom: 8 }}>{a.nome}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '3px 8px', borderRadius: 4, cursor: 'pointer' }}>Dati</span>
                      <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '3px 8px', borderRadius: 4, cursor: 'pointer' }}>Forecast</span>
                      <span style={{ background: '#1e2030', color: '#6b7280', fontSize: 10, padding: '3px 8px', borderRadius: 4, cursor: 'pointer' }}>Report</span>
                    </div>
                  </div>
                ))}
                {standalone.length === 0 && (
                  <div style={{ gridColumn: '1/-1', background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 10, padding: 40, textAlign: 'center' }}>
                    <p style={{ color: '#4b5563', fontSize: 13 }}>Nessuna azienda standalone ancora.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL NUOVO GRUPPO */}
      {showFormGruppo && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 12, padding: 24, width: 400 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Nuovo gruppo</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Nome gruppo</label>
              <input value={nomeGruppo} onChange={e => setNomeGruppo(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '8px 12px', background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 6, color: '#fff', fontSize: 13 }}
                placeholder="es. Hyndaco Group" />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Descrizione (opzionale)</label>
              <input value={descGruppo} onChange={e => setDescGruppo(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '8px 12px', background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 6, color: '#fff', fontSize: 13 }}
                placeholder="es. Holding principale" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={aggiungiGruppo} style={{ background: '#4f8ef7', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontSize: 13, cursor: 'pointer', flex: 1 }}>Salva</button>
              <button onClick={() => setShowFormGruppo(false)} style={{ background: '#1e2030', color: '#9ca3af', border: '0.5px solid #2a2d3a', borderRadius: 6, padding: '8px 16px', fontSize: 13, cursor: 'pointer' }}>Annulla</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL NUOVA AZIENDA */}
      {showFormAzienda && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: '#161822', border: '0.5px solid #2a2d3a', borderRadius: 12, padding: 24, width: 400 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 16 }}>Nuova azienda</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Nome azienda</label>
              <input value={nomeAzienda} onChange={e => setNomeAzienda(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '8px 12px', background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 6, color: '#fff', fontSize: 13 }}
                placeholder="es. Rossi S.r.l." />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Settore</label>
              <select value={settoreAzienda} onChange={e => setSettoreAzienda(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '8px 12px', background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 6, color: '#fff', fontSize: 13 }}>
                <option value="">Seleziona settore</option>
                <option value="retail">Retail</option>
                <option value="servizi">Servizi</option>
                <option value="produzione">Produzione</option>
                <option value="immobiliare">Immobiliare</option>
                <option value="altro">Altro</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#9ca3af' }}>Assegna a gruppo</label>
              <select value={gruppoAzienda} onChange={e => setGruppoAzienda(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '8px 12px', background: '#0f1117', border: '0.5px solid #2a2d3a', borderRadius: 6, color: '#fff', fontSize: 13 }}>
                <option value="standalone">Standalone (nessun gruppo)</option>
                {gruppi.map(g => <option key={g.id} value={g.id}>{g.nome}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={aggiungiAzienda} style={{ background: '#4f8ef7', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 16px', fontSize: 13, cursor: 'pointer', flex: 1 }}>Salva</button>
              <button onClick={() => setShowFormAzienda(false)} style={{ background: '#1e2030', color: '#9ca3af', border: '0.5px solid #2a2d3a', borderRadius: 6, padding: '8px 16px', fontSize: 13, cursor: 'pointer' }}>Annulla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}