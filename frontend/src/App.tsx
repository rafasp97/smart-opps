import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  FileSearch,
  History,
  LayoutDashboard,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
  X,
} from 'lucide-react'
import { toast, Toaster } from 'sonner'
import * as Dialog from '@radix-ui/react-dialog'
import {
  DashboardShell,
  type DashboardShellNavSection,
} from '@/components/block/dashboard-shell'
import { analyzeLog, getLogs } from '@/lib/api'
import type { AnalysisResult, LogInput, LogRecord } from '@/types/log'
import './App.css'

const navigation: DashboardShellNavSection[] = [
  {
    id: 'workspace',
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
      { id: 'analyze', label: 'Analisar log', icon: FileSearch },
      { id: 'history', label: 'Histórico', icon: History },
    ],
  },
]

const emptyForm: LogInput = {
  level: 'ERROR',
  environment: 'production',
  app: '',
  value: '',
}

type SeverityFilter = 'all' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Data indisponível'

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function severityTone(level: string) {
  const normalized = level.toUpperCase()
  if (normalized === 'ERROR' || normalized === 'FATAL' || normalized === 'CRITICAL') return 'critical'
  if (normalized === 'WARN' || normalized === 'WARNING') return 'warning'
  if (normalized === 'INFO') return 'info'
  return 'neutral'
}

function humanizeError(error: unknown) {
  if (error instanceof TypeError) {
    return 'Não foi possível conectar à API. Confira se o NestJS está rodando em localhost:3000.'
  }
  return error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'
}

function SeverityBadge({ level }: { level: string }) {
  const tone = severityTone(level)
  return <span className={`severity-badge severity-badge--${tone}`}>{level}</span>
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  tone = 'mint',
}: {
  label: string
  value: string | number
  note: string
  icon: typeof Activity
  tone?: 'mint' | 'amber' | 'slate'
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-icon--${tone}`}>
        <Icon size={17} strokeWidth={1.8} />
      </div>
      <div className="metric-copy">
        <span className="eyebrow">{label}</span>
        <strong className="metric-value">{value}</strong>
        <span className="metric-note">{note}</span>
      </div>
      <ArrowDownRight className="metric-trend" size={15} aria-hidden="true" />
    </article>
  )
}

function LogForm({
  onSubmit,
  busy,
  result,
  onClearResult,
}: {
  onSubmit: (input: LogInput) => Promise<void>
  busy: boolean
  result: AnalysisResult | null
  onClearResult: () => void
}) {
  const [form, setForm] = useState<LogInput>(emptyForm)

  function update<K extends keyof LogInput>(key: K, value: LogInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSubmit(form)
  }

  return (
    <section className="panel analyzer-panel" aria-labelledby="analyzer-heading">
      <div className="panel-heading">
        <div>
          <span className="panel-kicker"><Sparkles size={13} /> Análise inteligente</span>
          <h2 id="analyzer-heading">Entenda o que aconteceu</h2>
          <p>Envie um log para encontrar a causa provável e os próximos passos.</p>
        </div>
        <div className="panel-heading-mark"><Terminal size={17} /></div>
      </div>

      <form className="log-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="field">
            <span>Nível</span>
            <select value={form.level} onChange={(event) => update('level', event.target.value)}>
              <option value="ERROR">Erro</option>
              <option value="WARN">Aviso</option>
              <option value="INFO">Informação</option>
              <option value="DEBUG">Debug</option>
            </select>
          </label>
          <label className="field">
            <span>Ambiente</span>
            <select value={form.environment} onChange={(event) => update('environment', event.target.value)}>
              <option value="production">Produção</option>
              <option value="staging">Staging</option>
              <option value="development">Desenvolvimento</option>
            </select>
          </label>
          <label className="field field--full">
            <span>Aplicação</span>
            <input
              value={form.app}
              onChange={(event) => update('app', event.target.value)}
              placeholder="Ex.: payment-api"
              required
              autoComplete="off"
            />
          </label>
          <label className="field field--full">
            <span>Conteúdo do log</span>
            <textarea
              value={form.value}
              onChange={(event) => update('value', event.target.value)}
              placeholder={'Cole a mensagem de erro ou o stack trace…\n\nEx.: Connection refused to PostgreSQL after 5 retries.'}
              rows={6}
              required
            />
          </label>
        </div>
        <div className="form-footer">
          <span className="privacy-note"><ShieldCheck size={14} /> A análise é gerada pela IA da Groq</span>
          <button className="primary-button" type="submit" disabled={busy || !form.app.trim() || !form.value.trim()}>
            {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={15} />}
            {busy ? 'Analisando…' : 'Analisar log'}
            {!busy && <ArrowRight size={15} />}
          </button>
        </div>
      </form>

      {result && (
        <div className="analysis-result" aria-live="polite">
          <div className="result-header">
            <span className="result-icon"><Check size={14} /></span>
            <div>
              <strong>Análise concluída</strong>
              <span>{result.input.app} · {result.input.environment}</span>
            </div>
            <button className="text-button result-close" onClick={onClearResult} type="button">Fechar</button>
          </div>
          <div className="result-body">{result.result}</div>
        </div>
      )}
    </section>
  )
}

function LogRow({ log, onSelect }: { log: LogRecord; onSelect: (log: LogRecord) => void }) {
  return (
    <button className="log-row" type="button" onClick={() => onSelect(log)}>
      <span className={`log-row-icon log-row-icon--${severityTone(log.level)}`}><CircleAlert size={15} /></span>
      <span className="log-row-main">
        <span className="log-row-title">{log.app}</span>
        <span className="log-row-preview">{log.value}</span>
      </span>
      <span className="log-row-meta">
        <SeverityBadge level={log.level} />
        <span>{formatDate(log.createdAt)}</span>
      </span>
    </button>
  )
}

function RecentLogs({
  logs,
  loading,
  onSelect,
  onShowHistory,
}: {
  logs: LogRecord[]
  loading: boolean
  onSelect: (log: LogRecord) => void
  onShowHistory: () => void
}) {
  return (
    <section className="panel recent-panel" aria-labelledby="recent-heading">
      <div className="panel-heading panel-heading--compact">
        <div>
          <span className="panel-kicker"><Activity size={13} /> Monitoramento</span>
          <h2 id="recent-heading">Atividade recente</h2>
        </div>
        {logs.length > 0 && <button className="text-button" onClick={onShowHistory} type="button">Ver histórico <ArrowRight size={14} /></button>}
      </div>
      {loading ? (
        <div className="list-state"><LoaderCircle className="spin" size={19} /> Carregando atividade…</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><FileSearch size={20} /></span>
          <strong>Nenhuma análise por aqui</strong>
          <span>Os logs analisados vão aparecer neste espaço.</span>
        </div>
      ) : (
        <div className="log-list">{logs.slice(0, 5).map((log) => <LogRow key={log.id} log={log} onSelect={onSelect} />)}</div>
      )}
      <div className="panel-footnote"><Clock3 size={13} /> Atualizado com os registros salvos na API</div>
    </section>
  )
}

function LogDetailsDialog({ log, onClose }: { log: LogRecord; onClose: () => void }) {
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="event-dialog-overlay" />
        <Dialog.Content className="event-dialog-content">
          <header className="event-dialog-header">
            <div className="event-dialog-heading">
              <span className="event-dialog-eyebrow"><CircleAlert size={14} /> DETALHES DO EVENTO</span>
              <Dialog.Title className="event-dialog-title">{log.app}</Dialog.Title>
              <Dialog.Description className="event-dialog-description">
                Log original e análise gerada pela inteligência artificial.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button className="event-dialog-close" type="button" aria-label="Fechar detalhes do evento">
                <X size={18} />
              </button>
            </Dialog.Close>
          </header>

          <div className="event-dialog-meta">
            <SeverityBadge level={log.level} />
            <span className="event-meta-item"><span>Ambiente</span><strong>{log.environment}</strong></span>
            <span className="event-meta-item"><span>Recebido em</span><strong>{formatDate(log.createdAt)}</strong></span>
            <span className="event-meta-item event-meta-id"><span>ID do registro</span><strong title={log.id}>{log.id}</strong></span>
          </div>

          <div className="event-dialog-body">
            <section className="event-log-section" aria-labelledby="event-log-heading">
              <div className="event-section-heading">
                <span className="event-section-icon event-section-icon--code"><Terminal size={15} /></span>
                <div><h3 id="event-log-heading">Log original</h3><p>Conteúdo recebido da aplicação</p></div>
              </div>
              <pre className="event-code-block">{log.value}</pre>
            </section>
            <section className="event-analysis-section" aria-labelledby="event-analysis-heading">
              <div className="event-section-heading">
                <span className="event-section-icon event-section-icon--analysis"><Sparkles size={15} /></span>
                <div><h3 id="event-analysis-heading">Análise da IA</h3><p>Resumo, causa provável e recomendações</p></div>
              </div>
              <div className="event-analysis-copy">
                {log.result || 'Não há análise salva para este registro.'}
              </div>
            </section>
          </div>

          <footer className="event-dialog-footer">
            <span><ShieldCheck size={14} /> Análise salva no histórico do Smart Opps</span>
            <Dialog.Close asChild><button className="event-dialog-done" type="button">Concluir</button></Dialog.Close>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function App() {
  const [logs, setLogs] = useState<LogRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [apiError, setApiError] = useState('')
  const [activePage, setActivePage] = useState('overview')
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [selectedLog, setSelectedLog] = useState<LogRecord | null>(null)
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all')

  async function loadLogs(showFailure = true) {
    try {
      const data = await getLogs()
      setLogs(data)
      setApiError('')
      return data
    } catch (error) {
      if (showFailure) setApiError(humanizeError(error))
      return null
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    void loadLogs()
  }, [])

  const filteredLogs = useMemo(
    () => severityFilter === 'all' ? logs : logs.filter((log) => log.level.toUpperCase() === severityFilter),
    [logs, severityFilter],
  )
  const errorCount = logs.filter((log) => ['ERROR', 'FATAL', 'CRITICAL'].includes(log.level.toUpperCase())).length
  const appCount = new Set(logs.map((log) => log.app)).size
  const pageTitle = activePage === 'history' ? 'Histórico' : activePage === 'analyze' ? 'Analisar log' : 'Visão geral'

  async function handleAnalyze(input: LogInput) {
    setBusy(true)
    setAnalysis(null)
    try {
      const result = await analyzeLog(input)
      setAnalysis({ input, result })
      const updated = await loadLogs(false)
      const saved = updated?.find((log) => log.app === input.app && log.value === input.value)
      if (saved) setAnalysis({ input, result, record: saved })
      toast.success('Log analisado com sucesso.')
    } catch (error) {
      const message = humanizeError(error)
      toast.error('Não foi possível analisar o log', { description: message })
    } finally {
      setBusy(false)
    }
  }

  async function refresh() {
    setRefreshing(true)
    await loadLogs()
  }

  function selectLog(log: LogRecord) {
    setSelectedLog(log)
  }

  const shellActions = (
    <div className="shell-actions">
      <span className={`api-status ${apiError ? 'api-status--offline' : ''}`}>
        <span className="api-status-dot" />
        {loading ? 'Conectando' : apiError ? 'API offline' : 'API conectada'}
      </span>
      <button className="icon-button" type="button" onClick={() => void refresh()} aria-label="Atualizar dados" title="Atualizar dados">
        <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
      </button>
    </div>
  )

  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      <DashboardShell
        className="app-shell"
        brand={{
          name: 'smart opps',
          description: 'Log intelligence',
          logo: <span className="brand-mark"><Activity size={17} strokeWidth={2.3} /></span>,
        }}
        navigation={navigation}
        activeItemId={activePage}
        onActiveItemChange={setActivePage}
        title={pageTitle}
        status={loading ? 'Conectando…' : apiError ? 'Sem conexão' : 'Operacional'}
        statusTone={loading ? 'neutral' : apiError ? 'warning' : 'success'}
        headerActions={shellActions}
        secondaryNavigation={[
          { id: 'swagger', label: 'Documentação da API', icon: Terminal, href: 'http://localhost:3000/swagger' },
        ]}
        defaultSidebarWidth={228}
      >
        <main className="page-content">
          <div className="page-intro">
            <div>
              <span className="overline"><span className="overline-mark" /> LOG INTELLIGENCE PLATFORM</span>
              <h1>{activePage === 'history' ? 'Histórico de análises' : activePage === 'analyze' ? 'Investigue um evento' : 'Insights operacionais, sem ruído.'}</h1>
              <p>{activePage === 'history' ? 'Revisite logs, resultados e recomendações gerados pela IA.' : activePage === 'analyze' ? 'Transforme mensagens técnicas em próximos passos claros.' : 'Acompanhe incidentes e entenda seus logs com inteligência artificial.'}</p>
            </div>
            {activePage !== 'history' && <div className="intro-chip"><Zap size={14} /> Análise assistida por IA</div>}
          </div>

          {apiError && (
            <div className="connection-banner" role="status">
              <span className="connection-icon"><CircleAlert size={16} /></span>
              <div><strong>Não foi possível carregar os registros</strong><span>{apiError}</span></div>
              <button className="banner-retry" type="button" onClick={() => void refresh()}>Tentar novamente</button>
            </div>
          )}

          {activePage !== 'history' && (
            <div className="metrics-grid">
              <MetricCard label="LOGS ANALISADOS" value={logs.length} note="Total de registros" icon={Activity} />
              <MetricCard label="ALTA SEVERIDADE" value={errorCount} note="Eventos classificados como erro" icon={CircleAlert} tone="amber" />
              <MetricCard label="APLICAÇÕES" value={appCount} note="Serviços monitorados" icon={Terminal} tone="slate" />
            </div>
          )}

          {activePage === 'overview' && (
            <div className="workspace-grid">
              <LogForm onSubmit={handleAnalyze} busy={busy} result={analysis} onClearResult={() => setAnalysis(null)} />
              <RecentLogs
                logs={logs}
                loading={loading}
                onSelect={selectLog}
                onShowHistory={() => setActivePage('history')}
              />
            </div>
          )}

          {activePage === 'analyze' && (
            <div className="analyze-layout">
              <LogForm onSubmit={handleAnalyze} busy={busy} result={analysis} onClearResult={() => setAnalysis(null)} />
              <aside className="side-note">
                <div className="side-note-icon"><Sparkles size={17} /></div>
                <span className="panel-kicker">Como funciona</span>
                <h2>Do log à ação recomendada.</h2>
                <p>A IA resume o problema, aponta causas prováveis e sugere ações priorizadas — sempre em português.</p>
                <div className="side-note-step"><span>01</span><div><strong>Envie o contexto</strong><small>Aplicação, ambiente e conteúdo do log.</small></div></div>
                <div className="side-note-step"><span>02</span><div><strong>Receba a análise</strong><small>Resumo, gravidade, causa e recomendações.</small></div></div>
              </aside>
            </div>
          )}

          {activePage === 'history' && (
            <section className="panel history-panel" aria-labelledby="history-heading">
              <div className="panel-heading panel-heading--compact history-heading">
                <div>
                  <span className="panel-kicker"><History size={13} /> Registros salvos</span>
                  <h2 id="history-heading">Todas as análises</h2>
                  <p>{filteredLogs.length} {filteredLogs.length === 1 ? 'registro' : 'registros'} encontrados</p>
                </div>
                <label className="filter-select">
                  <span>Severidade</span>
                  <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value as SeverityFilter)}>
                    <option value="all">Todas</option>
                    <option value="ERROR">Erro</option>
                    <option value="WARN">Aviso</option>
                    <option value="INFO">Informação</option>
                    <option value="DEBUG">Debug</option>
                  </select>
                </label>
              </div>
              {loading ? (
                <div className="list-state"><LoaderCircle className="spin" size={19} /> Carregando registros…</div>
              ) : filteredLogs.length === 0 ? (
                <div className="empty-state history-empty">
                  <span className="empty-icon"><FileSearch size={20} /></span>
                  <strong>{logs.length ? 'Nenhum resultado para este filtro' : 'Seu histórico está vazio'}</strong>
                  <span>{logs.length ? 'Tente selecionar outra severidade.' : 'Analise um log para começar a acompanhar seus incidentes.'}</span>
                  {!logs.length && <button className="text-button" onClick={() => setActivePage('analyze')} type="button">Analisar primeiro log <ArrowRight size={14} /></button>}
                </div>
              ) : (
                <div className="log-list history-list">{filteredLogs.map((log) => <LogRow key={log.id} log={log} onSelect={selectLog} />)}</div>
              )}
            </section>
          )}

          {selectedLog && <LogDetailsDialog log={selectedLog} onClose={() => setSelectedLog(null)} />}

          <footer className="app-footer">
            <span><span className="footer-dot" /> Smart Opps <span className="footer-separator">/</span> Monitoramento inteligente</span>
            <span>Dados conectados à API local <Check size={13} /></span>
          </footer>
        </main>
      </DashboardShell>
    </>
  )
}

export default App
