import './style.css'

type AgentKey = 'clinic' | 'dispatch' | 'support'
type TabKey = 'stack' | 'voice' | 'metrics'

const agents: Record<AgentKey, {
  label: string
  role: string
  model: string
  context: string
  response: string
  cpu: number
  latency: string
}> = {
  clinic: {
    label: 'Clinic intake',
    role: 'Voice-first triage assistant',
    model: 'Phi-3 mini / llama.cpp',
    context: 'Local FAQ, appointment rules, and escalation notes',
    response:
      'I can collect symptoms, ask the required safety questions, and summarize the case for staff. I will keep the conversation on-device and escalate anything urgent to a human.',
    cpu: 37,
    latency: '820 ms',
  },
  dispatch: {
    label: 'Field dispatch',
    role: 'Hands-free operations co-pilot',
    model: 'Mistral 7B Q4 / GGUF',
    context: 'Runbook snippets, job history, and parts catalog',
    response:
      'I found the matching runbook, checked the part list, and drafted the next action. The voice channel can read it back while the technician keeps working.',
    cpu: 46,
    latency: '1.1 s',
  },
  support: {
    label: 'Support desk',
    role: 'Open-source customer agent',
    model: 'Qwen2.5 3B / ONNX Runtime',
    context: 'Help center, ticket tags, and account policies',
    response:
      'I matched the issue to the refund workflow, prepared a friendly answer, and attached the policy source so an operator can approve it quickly.',
    cpu: 31,
    latency: '690 ms',
  },
}

let activeAgent: AgentKey = 'clinic'
let activeTab: TabKey = 'stack'
let recording = false
let transcript = agents[activeAgent].response

const app = document.querySelector<HTMLDivElement>('#app')!

function render() {
  const agent = agents[activeAgent]

  app.innerHTML = `
    <main class="shell">
      <aside class="sidebar" aria-label="Agent presets">
        <div class="brand">
          <div class="mark">LA</div>
          <div>
            <strong>LocalAgent</strong>
            <span>CPU voice agent demo</span>
          </div>
        </div>
        <nav class="preset-list">
          ${Object.entries(agents).map(([key, item]) => `
            <button class="preset ${key === activeAgent ? 'is-active' : ''}" data-agent="${key}">
              <span>${item.label}</span>
              <small>${item.role}</small>
            </button>
          `).join('')}
        </nav>
        <div class="repo-note">
          <span>Open-source stack</span>
          <strong>Browser UI + local inference adapters</strong>
          <p>Designed to be wired to llama.cpp, Whisper.cpp, Piper, or any CPU-safe backend.</p>
        </div>
      </aside>

      <section class="chat-panel" aria-label="Agent conversation">
        <header class="topbar">
          <div>
            <h1>Chat and voice agent, deployable on CPU</h1>
            <p>${agent.context}</p>
          </div>
          <div class="status-row">
            <span class="status online">Local model ready</span>
            <span class="status">No cloud required</span>
          </div>
        </header>

        <div class="conversation">
          <article class="message user">
            <div class="avatar">ZD</div>
            <div>
              <span class="label">Operator</span>
              <p>Can you handle the first contact by voice, ask smart follow-ups, and keep the summary ready for a human?</p>
            </div>
          </article>
          <article class="message agent">
            <div class="avatar agent-avatar">AI</div>
            <div>
              <span class="label">${agent.label}</span>
              <p id="agent-response">${transcript}</p>
            </div>
          </article>
        </div>

        <div class="composer">
          <button class="mic ${recording ? 'is-recording' : ''}" id="micButton" aria-pressed="${recording}">
            <span class="mic-dot"></span>
            ${recording ? 'Listening' : 'Push to talk'}
          </button>
          <div class="waveform" aria-hidden="true">
            ${Array.from({ length: 28 }, (_, index) => `<i style="--h:${20 + ((index * 17) % 58)}%"></i>`).join('')}
          </div>
          <button class="send" id="simulateButton">Simulate response</button>
        </div>
      </section>

      <aside class="inspector" aria-label="Deployment inspector">
        <div class="tabs">
          ${(['stack', 'voice', 'metrics'] as TabKey[]).map(tabKey => `
            <button class="${activeTab === tabKey ? 'is-active' : ''}" data-tab="${tabKey}">${tabKey}</button>
          `).join('')}
        </div>
        ${renderInspector(agent)}
      </aside>
    </main>
  `

  bindEvents()
}

function renderInspector(agent: typeof agents[AgentKey]) {
  if (activeTab === 'voice') {
    return `
      <section class="inspector-body">
        <h2>Voice pipeline</h2>
        <ol class="pipeline">
          <li><strong>Wake word</strong><span>Optional browser or edge device trigger</span></li>
          <li><strong>Speech-to-text</strong><span>Whisper.cpp streaming chunks</span></li>
          <li><strong>Agent loop</strong><span>Tool choice, memory, retrieval, guardrails</span></li>
          <li><strong>Text-to-speech</strong><span>Piper or Coqui voice output</span></li>
        </ol>
      </section>
    `
  }

  if (activeTab === 'metrics') {
    return `
      <section class="inspector-body">
        <h2>Runtime metrics</h2>
        <div class="meter">
          <span>CPU load</span><strong>${agent.cpu}%</strong>
          <i><b style="width:${agent.cpu}%"></b></i>
        </div>
        <div class="metric-grid">
          <div><span>Latency</span><strong>${agent.latency}</strong></div>
          <div><span>Memory</span><strong>3.2 GB</strong></div>
          <div><span>Tokens/s</span><strong>18.4</strong></div>
          <div><span>Quant</span><strong>Q4_K_M</strong></div>
        </div>
      </section>
    `
  }

  return `
    <section class="inspector-body">
      <h2>CPU deployment stack</h2>
      <div class="stack-card">
        <span>Inference</span>
        <strong>${agent.model}</strong>
      </div>
      <div class="stack-card">
        <span>Retrieval</span>
        <strong>SQLite FTS + local embeddings</strong>
      </div>
      <div class="stack-card">
        <span>Interface</span>
        <strong>Web chat, push-to-talk, operator handoff</strong>
      </div>
      <div class="checklist">
        <label><input type="checkbox" checked> Runs without GPU</label>
        <label><input type="checkbox" checked> Swappable model adapters</label>
        <label><input type="checkbox" checked> Source-cited responses</label>
      </div>
    </section>
  `
}

function bindEvents() {
  document.querySelectorAll<HTMLButtonElement>('[data-agent]').forEach((button) => {
    button.addEventListener('click', () => {
      activeAgent = button.dataset.agent as AgentKey
      transcript = agents[activeAgent].response
      render()
    })
  })

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      activeTab = button.dataset.tab as TabKey
      render()
    })
  })

  document.querySelector<HTMLButtonElement>('#micButton')?.addEventListener('click', () => {
    recording = !recording
    render()
  })

  document.querySelector<HTMLButtonElement>('#simulateButton')?.addEventListener('click', streamResponse)
}

function streamResponse() {
  const response = agents[activeAgent].response
  const output = document.querySelector<HTMLParagraphElement>('#agent-response')
  if (!output) return

  output.textContent = ''
  transcript = ''
  let index = 0
  const timer = window.setInterval(() => {
    transcript += response[index] ?? ''
    output.textContent = transcript
    index += 1
    if (index >= response.length) window.clearInterval(timer)
  }, 18)
}

render()
