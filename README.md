# LocalAgent CPU Voice Demo

A focused portfolio demo for an open-source chat and voice agent that can be deployed on CPU-first infrastructure.

## What it shows

- A real app-style interface rather than a marketing page.
- Preset agents for clinic intake, field dispatch, and support desk workflows.
- Push-to-talk state, waveform UI, and simulated streaming chat output.
- A deployment inspector for local inference, retrieval, voice pipeline, and runtime metrics.
- CPU-friendly stack notes for `llama.cpp`, Whisper.cpp, Piper, ONNX Runtime, SQLite FTS, and GGUF/quantized models.

## Why this matches the brief

The client asked for an AI full-stack expert to build an open-source chat/voice agent deployable on CPU. This demo is intentionally lightweight, dependency-minimal, and easy to extend into a real backend:

- Frontend: Vite + TypeScript
- Local model adapters: designed for llama.cpp, ONNX Runtime, or similar CPU-safe inference
- Speech-to-text: Whisper.cpp streaming chunks
- Text-to-speech: Piper or Coqui
- Knowledge retrieval: SQLite FTS or local embeddings

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
