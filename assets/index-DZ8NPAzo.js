(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={clinic:{label:`Clinic intake`,role:`Voice-first triage assistant`,model:`Phi-3 mini / llama.cpp`,context:`Local FAQ, appointment rules, and escalation notes`,response:`I can collect symptoms, ask the required safety questions, and summarize the case for staff. I will keep the conversation on-device and escalate anything urgent to a human.`,cpu:37,latency:`820 ms`},dispatch:{label:`Field dispatch`,role:`Hands-free operations co-pilot`,model:`Mistral 7B Q4 / GGUF`,context:`Runbook snippets, job history, and parts catalog`,response:`I found the matching runbook, checked the part list, and drafted the next action. The voice channel can read it back while the technician keeps working.`,cpu:46,latency:`1.1 s`},support:{label:`Support desk`,role:`Open-source customer agent`,model:`Qwen2.5 3B / ONNX Runtime`,context:`Help center, ticket tags, and account policies`,response:`I matched the issue to the refund workflow, prepared a friendly answer, and attached the policy source so an operator can approve it quickly.`,cpu:31,latency:`690 ms`}},t=`clinic`,n=`stack`,r=!1,i=e[t].response,a=document.querySelector(`#app`);function o(){let o=e[t];a.innerHTML=`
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
          ${Object.entries(e).map(([e,n])=>`
            <button class="preset ${e===t?`is-active`:``}" data-agent="${e}">
              <span>${n.label}</span>
              <small>${n.role}</small>
            </button>
          `).join(``)}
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
            <p>${o.context}</p>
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
              <span class="label">${o.label}</span>
              <p id="agent-response">${i}</p>
            </div>
          </article>
        </div>

        <div class="composer">
          <button class="mic ${r?`is-recording`:``}" id="micButton" aria-pressed="${r}">
            <span class="mic-dot"></span>
            ${r?`Listening`:`Push to talk`}
          </button>
          <div class="waveform" aria-hidden="true">
            ${Array.from({length:28},(e,t)=>`<i style="--h:${20+t*17%58}%"></i>`).join(``)}
          </div>
          <button class="send" id="simulateButton">Simulate response</button>
        </div>
      </section>

      <aside class="inspector" aria-label="Deployment inspector">
        <div class="tabs">
          ${[`stack`,`voice`,`metrics`].map(e=>`
            <button class="${n===e?`is-active`:``}" data-tab="${e}">${e}</button>
          `).join(``)}
        </div>
        ${s(o)}
      </aside>
    </main>
  `,c()}function s(e){return n===`voice`?`
      <section class="inspector-body">
        <h2>Voice pipeline</h2>
        <ol class="pipeline">
          <li><strong>Wake word</strong><span>Optional browser or edge device trigger</span></li>
          <li><strong>Speech-to-text</strong><span>Whisper.cpp streaming chunks</span></li>
          <li><strong>Agent loop</strong><span>Tool choice, memory, retrieval, guardrails</span></li>
          <li><strong>Text-to-speech</strong><span>Piper or Coqui voice output</span></li>
        </ol>
      </section>
    `:n===`metrics`?`
      <section class="inspector-body">
        <h2>Runtime metrics</h2>
        <div class="meter">
          <span>CPU load</span><strong>${e.cpu}%</strong>
          <i><b style="width:${e.cpu}%"></b></i>
        </div>
        <div class="metric-grid">
          <div><span>Latency</span><strong>${e.latency}</strong></div>
          <div><span>Memory</span><strong>3.2 GB</strong></div>
          <div><span>Tokens/s</span><strong>18.4</strong></div>
          <div><span>Quant</span><strong>Q4_K_M</strong></div>
        </div>
      </section>
    `:`
    <section class="inspector-body">
      <h2>CPU deployment stack</h2>
      <div class="stack-card">
        <span>Inference</span>
        <strong>${e.model}</strong>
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
  `}function c(){document.querySelectorAll(`[data-agent]`).forEach(n=>{n.addEventListener(`click`,()=>{t=n.dataset.agent,i=e[t].response,o()})}),document.querySelectorAll(`[data-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{n=e.dataset.tab,o()})}),document.querySelector(`#micButton`)?.addEventListener(`click`,()=>{r=!r,o()}),document.querySelector(`#simulateButton`)?.addEventListener(`click`,l)}function l(){let n=e[t].response,r=document.querySelector(`#agent-response`);if(!r)return;r.textContent=``,i=``;let a=0,o=window.setInterval(()=>{i+=n[a]??``,r.textContent=i,a+=1,a>=n.length&&window.clearInterval(o)},18)}o();