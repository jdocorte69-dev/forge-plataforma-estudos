/**
 * FORGE PLATFORM — CORE FRONTEND ENGINE (VANILLA JS)
 * Neuro-inclusive UI, SM-2 review loop and hybrid ambient audio engine.
 * Zero build step, zero external runtime dependencies.
 */
(function () {
  "use strict";

  const SAMPLE_CARD = {
    id: 1,
    category: "C17 / Concorrência",
    question: "O que caracteriza uma condição de corrida (Race Condition)?",
    answer: "Ocorre quando dois ou mais processos acessam um recurso compartilhado simultaneamente e o resultado depende da ordem de execução.",
    interval: 1,
    repetitions: 2,
    easiness_factor: 2.5,
  };

  const DEFAULT_RADAR = [3.2, 2.8, 3.0, 2.5, 2.1, 2.7, 2.4];
  const RADAR_LABELS = ["Conceitual", "Aplicação", "Raciocínio", "Debug", "Transferência", "Retenção", "Autonomia"];
  const STATIONS = {
    lofi: "jfKfPfyJRdk", // lofi hip hop radio — beats to relax/study to
    mpb: "NFYsBKjBKR8",  // Playlist Bossa Nova — voz e violão / MPB
  };

  function apiBase() {
    // Porta 8000 = backend Python local. Em HTTPS (GitHub Pages) a chamada
    // permanece same-origin para evitar mixed content; o fallback localStorage
    // assume o estado Offline (Local) quando não há API nesse endereço.
    if (location.protocol === "https:" || location.port === "8000") {
      return location.origin || "";
    }
    if (location.protocol === "http:") {
      return `http://${location.hostname || "localhost"}:8000`;
    }
    return "http://localhost:8000";
  }

  const ForgeApp = {
    apiBaseUrl: apiBase(),

    state: {
      isOnline: false,
      activeTab: "tab-hoje",
      zenMode: false,
      energy: "normal",
      durationMinutes: 25,
      cards: [],
      cardIndex: 0,
      timer: {
        duration: 25 * 60,
        remaining: 25 * 60,
        intervalId: null,
        isRunning: false,
      },
      audio: {
        context: null,
        gainNode: null,
        currentSynth: null,
        currentSynthId: null,
      },
      youtube: {
        player: null,
        ready: false,
        station: null,
        fallbackFrame: null,
        playing: false,
      },
    },

    init() {
      this.restorePreferences();
      this.checkBackendConnection();
      this.setupNavigation();
      this.setupTimer();
      this.setupEnergy();
      this.setupAudioEngine();
      this.setupStations();
      this.setupFlashcards();
      this.setupModals();
      this.setupZenMode();
      this.loadData();
      this.registerServiceWorker();
    },

    // ---------------------------------------------------------------- helpers
    restorePreferences() {
      try {
        this.state.zenMode = localStorage.getItem("forge_zen") === "1";
        this.state.energy = localStorage.getItem("forge_energy") || "normal";
      } catch (e) { /* localStorage indisponível */ }
      const minutesByEnergy = { low: 15, normal: 25, high: 45 };
      this.state.durationMinutes = minutesByEnergy[this.state.energy] || 25;
      if (this.state.zenMode) document.body.classList.add("zen-mode");
    },

    toast(message, ms) {
      const el = document.getElementById("toast");
      if (!el) return;
      el.textContent = message;
      el.classList.remove("hidden");
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add("hidden"), ms || 3200);
    },

    queue(key, item) {
      try {
        const items = JSON.parse(localStorage.getItem(key) || "[]");
        items.push(item);
        localStorage.setItem(key, JSON.stringify(items));
      } catch (e) {
        console.warn("FORGE: falha ao gravar no localStorage", e);
      }
    },

    readQueue(key) {
      try {
        return JSON.parse(localStorage.getItem(key) || "[]");
      } catch (e) {
        return [];
      }
    },

    clearQueue(key) {
      try { localStorage.removeItem(key); } catch (e) { /* noop */ }
    },

    // 1. Conexão, fallback e sincronização ---------------------------------
    async checkBackendConnection() {
      const badge = document.getElementById("sync-status");
      const setOffline = () => {
        this.state.isOnline = false;
        if (badge) {
          badge.className = "sync-badge offline";
          const label = badge.querySelector(".text");
          if (label) label.textContent = "Offline (Local)";
        }
      };
      // GitHub Pages e previews estáticos não têm backend: evita um fetch
      // recusado em /health e já entra no modo Offline (Local). A API só é
      // sondada quando o app roda na porta 8000 ou com ?api explícito.
      const wantsApi = location.port === "8000" || /[?&]api(?:=|&|$)/.test(location.search);
      if (/(^|\.)github\.io$/.test(location.hostname) || !wantsApi) {
        setOffline();
        return;
      }
      try {
        const res = await fetch(`${this.apiBaseUrl}/health`, { cache: "no-store" });
        if (!res.ok) throw new Error("API indisponível");
        this.state.isOnline = true;
        if (badge) {
          badge.className = "sync-badge online";
          const label = badge.querySelector(".text");
          if (label) label.textContent = "Online (API)";
        }
        this.flushQueue();
      } catch (e) {
        setOffline();
      }
    },

    async flushQueue() {
      const reviews = this.readQueue("forge_reviews");
      const errors = this.readQueue("forge_errors");
      const insights = this.readQueue("forge_insights");
      if (!reviews.length && !errors.length && !insights.length) return;
      try {
        const res = await fetch(`${this.apiBaseUrl}/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviews, errors, insights }),
        });
        if (!res.ok) throw new Error("Falha ao sincronizar");
        this.clearQueue("forge_reviews");
        this.clearQueue("forge_errors");
        this.clearQueue("forge_insights");
        this.toast(`Sincronizado: ${reviews.length + errors.length + insights.length} registro(s).`);
      } catch (e) {
        console.warn("FORGE: sync pendente; dados mantidos no dispositivo.", e);
      }
    },

    // 2. Navegação ----------------------------------------------------------
    setupNavigation() {
      const navItems = document.querySelectorAll(".bottom-nav .nav-item");
      navItems.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-tab");
          navItems.forEach((i) => {
            i.classList.remove("active");
            i.removeAttribute("aria-current");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-current", "page");
          if (target === "tab-foco") {
            document.body.classList.add("show-dock");
            this.state.activeTab = "tab-foco";
          } else {
            document.body.classList.remove("show-dock");
            document.querySelectorAll(".tab-content").forEach((tab) => tab.classList.remove("active"));
            const el = document.getElementById(target);
            if (el) el.classList.add("active");
            this.state.activeTab = target;
          }
        });
      });
    },

    // 3. Timer Pomodoro adaptativo -----------------------------------------
    setupTimer() {
      const display = document.getElementById("timer-text");
      const startBtn = document.getElementById("btn-timer-start");
      const resetBtn = document.getElementById("btn-timer-reset");
      const ring = document.getElementById("timer-progress");
      const presets = document.querySelectorAll(".preset-btn");
      const strokeMax = 377; // 2 * pi * 60

      this.updateTimerDisplay = () => {
        const m = String(Math.floor(this.state.timer.remaining / 60)).padStart(2, "0");
        const s = String(this.state.timer.remaining % 60).padStart(2, "0");
        if (display) display.textContent = `${m}:${s}`;
        const ratio = this.state.timer.duration > 0 ? this.state.timer.remaining / this.state.timer.duration : 0;
        if (ring) ring.style.strokeDashoffset = String(strokeMax - ratio * strokeMax);
      };

      const setDuration = (minutes) => {
        clearInterval(this.state.timer.intervalId);
        this.state.timer.isRunning = false;
        this.state.durationMinutes = minutes;
        this.state.timer.duration = minutes * 60;
        this.state.timer.remaining = minutes * 60;
        if (startBtn) startBtn.textContent = "▶";
        presets.forEach((p) => {
          const active = Number(p.getAttribute("data-minutes")) === minutes;
          p.classList.toggle("active", active);
          p.setAttribute("aria-pressed", String(active));
        });
        this.updateTimerDisplay();
      };

      if (startBtn) {
        startBtn.addEventListener("click", () => {
          if (this.state.timer.isRunning) {
            clearInterval(this.state.timer.intervalId);
            this.state.timer.isRunning = false;
            startBtn.textContent = "▶";
            this.toast("Timer pausado. Sem culpa: retome quando quiser.");
            return;
          }
          this.state.timer.isRunning = true;
          startBtn.textContent = "⏸";
          this.state.timer.intervalId = setInterval(() => {
            if (this.state.timer.remaining > 0) {
              this.state.timer.remaining -= 1;
              this.updateTimerDisplay();
            } else {
              this.completeBlock();
            }
          }, 1000);
        });
      }

      if (resetBtn) resetBtn.addEventListener("click", () => setDuration(this.state.durationMinutes));
      presets.forEach((btn) => {
        btn.addEventListener("click", () => setDuration(Number(btn.getAttribute("data-minutes"))));
      });

      this.setTimerDuration = setDuration;
      setDuration(this.state.durationMinutes);
    },

    completeBlock() {
      clearInterval(this.state.timer.intervalId);
      this.state.timer.isRunning = false;
      const startBtn = document.getElementById("btn-timer-start");
      if (startBtn) startBtn.textContent = "▶";
      this.playSoftBell();
      this.bumpBlockCount();
      this.toast("Bloco de foco concluído! Respire e faça uma pausa curta.", 6000);
    },

    bumpBlockCount() {
      const el = document.getElementById("today-blocks");
      if (!el) return;
      const parts = (el.textContent || "0/4").split("/");
      const done = Math.min(4, (Number(parts[0]) || 0) + 1);
      el.textContent = `${done}/4`;
      const card = el.closest(".stat-card");
      if (card) {
        card.classList.add("bump");
        setTimeout(() => card.classList.remove("bump"), 400);
      }
      try { localStorage.setItem("forge_blocks_today", String(done)); } catch (e) { /* noop */ }
    },

    playSoftBell() {
      try {
        const ctx = this.ensureAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.5);
      } catch (e) {
        console.warn("FORGE: sino não pôde ser reproduzido", e);
      }
    },

    // 4. Seletor de energia + Próxima Ação Única ----------------------------
    setupEnergy() {
      const buttons = document.querySelectorAll(".energy-btn");
      buttons.forEach((btn) => {
        const energy = btn.getAttribute("data-energy");
        const active = energy === this.state.energy;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.addEventListener("click", () => {
          const minutes = { low: 15, normal: 25, high: 45 }[energy] || 25;
          this.state.energy = energy;
          try { localStorage.setItem("forge_energy", energy); } catch (e) { /* noop */ }
          buttons.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle("active", isActive);
            b.setAttribute("aria-pressed", String(isActive));
          });
          this.setTimerDuration(minutes);
          const est = document.getElementById("focus-time-est");
          if (est) est.textContent = `~${minutes} minutos`;
          this.toast(`Energia ${energy === "low" ? "baixa" : energy === "high" ? "alta" : "normal"}: bloco de ${minutes} min.`);
        });
      });

      const startFocus = document.getElementById("btn-start-focus");
      if (startFocus) {
        startFocus.addEventListener("click", () => {
          if (!this.state.timer.isRunning) {
            const btn = document.getElementById("btn-timer-start");
            if (btn) btn.click();
          }
          if (window.matchMedia("(max-width: 767px)").matches) {
            document.body.classList.add("show-dock");
            const dock = document.querySelector(".sidebar-dock");
            if (dock) dock.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          this.toast("Foco iniciado. Uma coisa por vez.");
        });
      }
    },

    // 5. Motor de áudio sintético (Web Audio API) ---------------------------
    ensureAudioContext() {
      if (!this.state.audio.context) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) throw new Error("Web Audio API indisponível neste navegador");
        this.state.audio.context = new Ctx();
        this.state.audio.gainNode = this.state.audio.context.createGain();
        this.state.audio.gainNode.connect(this.state.audio.context.destination);
        this.state.audio.gainNode.gain.value = this.currentSynthVolume();
      }
      if (this.state.audio.context.state === "suspended") this.state.audio.context.resume();
      return this.state.audio.context;
    },

    currentSynthVolume() {
      const slider = document.getElementById("synth-volume");
      return slider ? parseFloat(slider.value) : 0.4;
    },

    setupAudioEngine() {
      const slider = document.getElementById("synth-volume");
      if (slider) {
        slider.addEventListener("input", (e) => {
          if (this.state.audio.gainNode) {
            this.state.audio.gainNode.gain.value = parseFloat(e.target.value);
          }
        });
      }

      const bind = (id, builder) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener("click", () => {
          try {
            this.ensureAudioContext();
            if (this.state.audio.currentSynthId === id) {
              this.stopCurrentSynth();
              return;
            }
            this.stopCurrentSynth();
            builder.call(this);
            this.state.audio.currentSynthId = id;
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            this.toast(`${btn.textContent.trim()} tocando — gerado offline.`);
          } catch (e) {
            this.toast("Não foi possível iniciar o áudio neste navegador.");
            console.warn("FORGE: erro no sintetizador", e);
          }
        });
      };

      bind("btn-synth-brown", this.playBrownNoise);
      bind("btn-synth-rain", this.playRainNoise);
      bind("btn-synth-binaural", this.playBinauralAlpha);
    },

    stopCurrentSynth() {
      const synth = this.state.audio.currentSynth;
      if (synth) {
        try { synth.stop(); } catch (e) { /* já parado */ }
        try { synth.disconnect(); } catch (e) { /* composite */ }
      }
      this.state.audio.currentSynth = null;
      this.state.audio.currentSynthId = null;
      document.querySelectorAll(".synth-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
    },

    playBrownNoise() {
      const ctx = this.state.audio.context;
      const size = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const out = buffer.getChannelData(0);
      let last = 0.0;
      for (let i = 0; i < size; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (last + 0.02 * white) / 1.02;
        last = out[i];
        out[i] *= 3.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 300;
      source.connect(lowpass);
      lowpass.connect(this.state.audio.gainNode);
      source.start();
      this.state.audio.currentSynth = {
        stop: () => source.stop(),
        disconnect: () => { source.disconnect(); lowpass.disconnect(); },
      };
    },

    playRainNoise() {
      const ctx = this.state.audio.context;
      const size = 3 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      // Ruído rosa aproximado (Voss-McCartney simplificado).
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < size; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.0990460;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 1400;
      bandpass.Q.value = 0.35;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.55;

      // LFO: variação lenta da intensidade da chuva.
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 0.22;
      lfo.connect(lfoGain);
      lfoGain.connect(rainGain.gain);

      source.connect(bandpass);
      bandpass.connect(rainGain);
      rainGain.connect(this.state.audio.gainNode);
      source.start();
      lfo.start();

      this.state.audio.currentSynth = {
        stop: () => { source.stop(); lfo.stop(); },
        disconnect: () => { source.disconnect(); bandpass.disconnect(); rainGain.disconnect(); lfo.disconnect(); lfoGain.disconnect(); },
      };
    },

    playBinauralAlpha() {
      const ctx = this.state.audio.context;
      const merger = ctx.createChannelMerger(2);
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      oscL.type = "sine";
      oscR.type = "sine";
      oscL.frequency.value = 200; // canal esquerdo
      oscR.frequency.value = 210; // canal direito => 10 Hz Alpha
      const soften = ctx.createGain();
      soften.gain.value = 0.28;
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(soften);
      soften.connect(this.state.audio.gainNode);
      oscL.start();
      oscR.start();
      this.state.audio.currentSynth = {
        stop: () => { oscL.stop(); oscR.stop(); },
        disconnect: () => { oscL.disconnect(); oscR.disconnect(); merger.disconnect(); soften.disconnect(); },
      };
      this.toast("Use fones: 200 Hz (E) + 210 Hz (D) = 10 Hz Alpha.");
    },

    // 6. Estações curadas (carregamento sob clique) -------------------------
    setupStations() {
      const buttons = document.querySelectorAll(".station-btn");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const stream = btn.getAttribute("data-stream");
          if (this.state.youtube.station === stream && this.state.youtube.playing) {
            this.pauseStation();
            return;
          }
          this.stopSynthBeforeStream();
          buttons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          this.state.youtube.station = stream;
          document.getElementById("youtube-player-container").classList.remove("hidden");
          this.startStation(STATIONS[stream]);
        });
      });

      const playBtn = document.getElementById("btn-yt-play");
      if (playBtn) playBtn.addEventListener("click", () => this.toggleStation());
      const stopBtn = document.getElementById("btn-yt-stop");
      if (stopBtn) {
        stopBtn.addEventListener("click", () => {
          const yt = this.state.youtube;
          if (yt.player && yt.ready) {
            yt.player.stopVideo();
          } else if (yt.fallbackFrame && yt.fallbackFrame.contentWindow) {
            yt.fallbackFrame.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', "*");
          }
          yt.playing = false;
          if (playBtn) playBtn.textContent = "Reproduzir";
          document.querySelectorAll(".station-btn").forEach((b) => {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
          });
          yt.station = null;
        });
      }
      const vol = document.getElementById("yt-volume");
      if (vol) {
        vol.addEventListener("input", (e) => {
          const yt = this.state.youtube;
          if (yt.player && yt.ready) yt.player.setVolume(Number(e.target.value));
          else if (yt.fallbackFrame && yt.fallbackFrame.contentWindow) {
            yt.fallbackFrame.contentWindow.postMessage(
              `{"event":"command","func":"setVolume","args":[${Number(e.target.value)}]}`, "*"
            );
          }
        });
      }
    },

    stopSynthBeforeStream() {
      this.stopCurrentSynth();
      const ctx = this.state.audio.context;
      if (ctx && ctx.state === "running") ctx.suspend();
    },

    startStation(videoId) {
      if (!videoId) return;
      const yt = this.state.youtube;
      const playBtn = document.getElementById("btn-yt-play");
      const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;

      if (!window.YT || !window.YT.Player) {
        if (!yt._apiLoading) {
          yt._apiLoading = true;
          const tag = document.createElement("script");
          tag.src = "https://www.youtube.com/iframe_api";
          document.head.appendChild(tag);
          window.onYouTubeIframeAPIReady = () => {
            yt.apiReady = true;
            if (yt.pendingVideoId) this.createPlayer(yt.pendingVideoId);
          };
          setTimeout(() => {
            if (!yt.ready && !yt.fallbackFrame) this.createFallbackFrame(embedUrl);
          }, 4000);
        }
        yt.pendingVideoId = videoId;
        if (yt.apiReady) this.createPlayer(videoId);
        return;
      }
      this.createPlayer(videoId);
    },

    createPlayer(videoId) {
      const yt = this.state.youtube;
      const host = document.getElementById("yt-player");
      if (!host || !window.YT || !window.YT.Player) return;
      if (yt.player && yt.player.destroy) {
        try { yt.player.destroy(); } catch (e) { /* noop */ }
      }
      host.innerHTML = "";
      const node = document.createElement("div");
      host.appendChild(node);
      yt.player = new window.YT.Player(node, {
        height: "180",
        width: "320",
        videoId: videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          disablekb: 1,
          fs: 0,
          enablejsapi: 1,
        },
        events: {
          onReady: (ev) => {
            yt.ready = true;
            ev.target.setVolume(Number((document.getElementById("yt-volume") || {}).value || 50));
            ev.target.playVideo();
            yt.playing = true;
            const btn = document.getElementById("btn-yt-play");
            if (btn) btn.textContent = "Pausar";
          },
          onError: () => this.toast("Estação indisponível no momento. Tente a outra."),
        },
      });
      yt.ready = false;
      yt.playing = true;
    },

    createFallbackFrame(url) {
      const yt = this.state.youtube;
      const host = document.getElementById("yt-player");
      if (!host || yt.fallbackFrame) return;
      host.innerHTML = "";
      const frame = document.createElement("iframe");
      frame.src = url;
      frame.title = "Estação de áudio curada";
      frame.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      frame.allowFullscreen = false;
      host.appendChild(frame);
      yt.fallbackFrame = frame;
      yt.playing = true;
      const btn = document.getElementById("btn-yt-play");
      if (btn) btn.textContent = "Pausar";
    },

    toggleStation() {
      const yt = this.state.youtube;
      const btn = document.getElementById("btn-yt-play");
      if (!yt.station) {
        this.toast("Escolha uma estação primeiro.");
        return;
      }
      if (yt.player && yt.ready) {
        const state = yt.player.getPlayerState();
        if (state === 1) {
          yt.player.pauseVideo();
          yt.playing = false;
          if (btn) btn.textContent = "Reproduzir";
        } else {
          yt.player.playVideo();
          yt.playing = true;
          if (btn) btn.textContent = "Pausar";
        }
      } else if (yt.fallbackFrame && yt.fallbackFrame.contentWindow) {
        const func = yt.playing ? "pauseVideo" : "playVideo";
        yt.fallbackFrame.contentWindow.postMessage(
          `{"event":"command","func":"${func}","args":""}`, "*"
        );
        yt.playing = !yt.playing;
        if (btn) btn.textContent = yt.playing ? "Pausar" : "Reproduzir";
      }
    },

    pauseStation() {
      const yt = this.state.youtube;
      if (yt.player && yt.ready) yt.player.pauseVideo();
      else if (yt.fallbackFrame && yt.fallbackFrame.contentWindow) {
        yt.fallbackFrame.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "*");
      }
      yt.playing = false;
      const btn = document.getElementById("btn-yt-play");
      if (btn) btn.textContent = "Reproduzir";
    },

    // 7. Flashcards SM-2 ----------------------------------------------------
    setupFlashcards() {
      const card = document.getElementById("active-flashcard");
      const controls = document.getElementById("sm2-controls");
      if (!card) return;

      const flip = () => {
        card.classList.toggle("flipped");
        if (controls) controls.classList.toggle("hidden", !card.classList.contains("flipped"));
      };
      card.addEventListener("click", flip);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip();
        }
      });

      document.querySelectorAll(".sm2-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.submitReview(Number(btn.getAttribute("data-quality")));
          card.classList.remove("flipped");
          if (controls) controls.classList.add("hidden");
        });
      });

      const refresh = document.getElementById("btn-refresh-cards");
      if (refresh) refresh.addEventListener("click", () => this.loadFlashcards());
    },

    renderCard() {
      const card = this.state.cards[this.state.cardIndex];
      const category = document.getElementById("fc-category");
      const question = document.getElementById("fc-question");
      const answer = document.getElementById("fc-answer");
      const progress = document.getElementById("flashcard-progress");
      if (!card) {
        if (question) question.textContent = "Nenhum cartão vencido. Volte mais tarde ou revise a pauta diária.";
        if (answer) answer.textContent = "Professor: use /status para acompanhar a fila de revisão.";
        if (category) category.textContent = "FORGE / Revisão";
        if (progress) progress.textContent = "Fila vazia.";
        return;
      }
      if (category) category.textContent = card.category || "FORGE / Revisão";
      if (question) question.textContent = card.question || card.front || "";
      if (answer) answer.textContent = card.answer || card.back || "";
      if (progress) {
        progress.textContent = `Cartão ${this.state.cardIndex + 1} de ${this.state.cards.length} na fila de revisão.`;
      }
      const el = document.getElementById("active-flashcard");
      if (el) {
        el.classList.remove("reward-pop");
        void el.offsetWidth;
        el.classList.add("reward-pop");
      }
    },

    async submitReview(quality) {
      const current = this.state.cards[this.state.cardIndex];
      const cardId = current ? current.id : 1;
      this.queue("forge_reviews", { id: cardId, quality, timestamp: new Date().toISOString() });
      if (this.state.isOnline) {
        try {
          await fetch(`${this.apiBaseUrl}/flashcards/${cardId}/review`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quality }),
          });
          this.clearQueue("forge_reviews");
        } catch (e) {
          console.warn("FORGE: revisão mantida na fila local.", e);
        }
      }
      this.toast(quality >= 5 ? "Domínio registrado! Próxima revisão mais longa." : "Registrado. Revisaremos de novo em breve.");
      if (this.state.cardIndex < this.state.cards.length - 1) {
        this.state.cardIndex += 1;
      } else {
        this.state.cardIndex = 0;
        this.state.cards = [];
      }
      this.renderCard();
    },

    // 8. Dados do backend + radar ------------------------------------------
    async loadData() {
      await this.loadFlashcards();
      await this.loadSummary();
      await this.loadDailySchedule();
    },

    async loadFlashcards() {
      if (!this.state.isOnline) {
        this.state.cards = [SAMPLE_CARD];
        this.state.cardIndex = 0;
        this.renderCard();
        return;
      }
      try {
        const res = await fetch(`${this.apiBaseUrl}/flashcards/due`, { cache: "no-store" });
        if (!res.ok) throw new Error("Falha ao buscar flashcards");
        const cards = await res.json();
        this.state.cards = Array.isArray(cards) ? cards : [];
        this.state.cardIndex = 0;
        this.renderCard();
        if (this.state.cards.length) {
          const first = this.state.cards[0];
          const title = document.getElementById("focus-title");
          const desc = document.getElementById("focus-desc");
          if (title) title.textContent = `Revisar ${Math.min(3, this.state.cards.length)} flashcards`;
          if (desc) desc.textContent = `Fila de SM-2: ${this.state.cards.length} cartão(ões) vencidos. Comece por "${(first.category || "Revisão").split(" / ")[0]}".`;
        }
      } catch (e) {
        this.state.cards = [SAMPLE_CARD];
        this.renderCard();
      }
    },

    async loadSummary() {
      let concepts = [];
      if (this.state.isOnline) {
        try {
          const res = await fetch(`${this.apiBaseUrl}/status/summary`, { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            concepts = Array.isArray(data.concepts) ? data.concepts : [];
          }
        } catch (e) { /* usa fallback */ }
      }
      if (!concepts.length) {
        concepts = [
          { id: "C-01", track: "C17", title: "Ponteiros e Arrays", current_level: 4, target_level: 7, weighted_score: 54 },
          { id: "LNX-01", track: "Linux", title: "Shell, Pipes e Bash", current_level: 5, target_level: 6, weighted_score: 65 },
          { id: "BD-02", track: "Banco de Dados", title: "Índices B+ Tree e EXPLAIN", current_level: 3, target_level: 7, weighted_score: 41 },
        ];
      }
      this.renderTrilhas(concepts);
      const sums = DEFAULT_RADAR.map(() => 0);
      const counts = DEFAULT_RADAR.map(() => 0);
      const dims = ["conceptual", "application", "reasoning", "debugging", "transfer", "retention", "autonomy"];
      concepts.forEach((c) => {
        dims.forEach((dim, i) => {
          if (typeof c[dim] === "number") { sums[i] += c[dim]; counts[i] += 1; }
        });
      });
      const values = sums.map((s, i) => (counts[i] ? s / counts[i] : DEFAULT_RADAR[i]));
      this.drawRadar(values);
    },

    renderTrilhas(concepts) {
      const list = document.getElementById("trilhas-list");
      if (!list) return;
      list.textContent = "";
      const groups = new Map();
      concepts.forEach((c) => {
        const key = c.track || "Geral";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(c);
      });
      groups.forEach((items, track) => {
        const avg = items.reduce((s, c) => s + (Number(c.weighted_score) || 0), 0) / items.length;
        const level = Math.max(...items.map((c) => Number(c.current_level) || 0));
        const details = document.createElement("details");
        details.className = "trilha-item";
        const summary = document.createElement("summary");
        const name = document.createElement("span");
        name.className = "trilha-name";
        name.textContent = track;
        const badge = document.createElement("span");
        badge.className = "trilha-level";
        badge.textContent = `Nível N${level}`;
        summary.append(name, badge);
        const body = document.createElement("div");
        body.className = "trilha-body";
        const barWrap = document.createElement("div");
        barWrap.className = "progress-bar-container";
        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.style.width = `${Math.max(0, Math.min(100, avg))}%`;
        barWrap.appendChild(bar);
        const p = document.createElement("p");
        p.textContent = `${items.length} conceito(s). Próximo foco: ${items[0].title}.`;
        body.append(barWrap, p);
        details.append(summary, body);
        list.appendChild(details);
      });
    },

    drawRadar(values) {
      const svg = document.getElementById("radar-svg");
      if (!svg) return;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      const ns = "http://www.w3.org/2000/svg";
      const cx = 150, cy = 150, maxR = 108, n = values.length;
      const point = (i, r) => {
        const a = (Math.PI * 2 * i) / n - Math.PI / 2;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      };
      const make = (tag, attrs) => {
        const el = document.createElementNS(ns, tag);
        Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
        return el;
      };
      for (let ring = 1; ring <= 4; ring++) {
        const pts = Array.from({ length: n }, (_, i) => point(i, (maxR / 4) * ring)).join(" ");
        svg.appendChild(make("polygon", { points: pts, class: "radar-grid" }));
      }
      for (let i = 0; i < n; i++) {
        svg.appendChild(make("line", {
          x1: cx, y1: cy,
          x2: (cx + maxR * Math.cos((Math.PI * 2 * i) / n - Math.PI / 2)).toFixed(1),
          y2: (cy + maxR * Math.sin((Math.PI * 2 * i) / n - Math.PI / 2)).toFixed(1),
          class: "radar-axis",
        }));
        const label = make("text", {
          x: (cx + (maxR + 14) * Math.cos((Math.PI * 2 * i) / n - Math.PI / 2)).toFixed(1),
          y: (cy + (maxR + 14) * Math.sin((Math.PI * 2 * i) / n - Math.PI / 2)).toFixed(1),
          class: "radar-label",
          "text-anchor": "middle",
        });
        label.textContent = RADAR_LABELS[i] || "";
        svg.appendChild(label);
      }
      const dataPts = values.map((v, i) => point(i, Math.max(0, Math.min(4, v)) * (maxR / 4))).join(" ");
      svg.appendChild(make("polygon", { points: dataPts, class: "radar-data" }));
    },

    async loadDailySchedule() {
      const el = document.getElementById("daily-schedule");
      if (!el) return;
      if (this.state.isOnline) {
        try {
          const res = await fetch(`${this.apiBaseUrl}/schedule/daily`, { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            el.textContent = data.schedule || "Pauta indisponível.";
            return;
          }
        } catch (e) { /* fallback local */ }
      }
      el.textContent = [
        "=== PAUTA DIÁRIA DE ENGENHARIA FORGE ===",
        `1. REVISÃO ESPAÇADA: ${this.state.cards.length} flashcard(s) na fila local.`,
        "2. REPATOLOGIZAÇÃO: revise seus erros registrados.",
        "3. FOCO DE EXPANSAÇÃO: escolha o conceito com menor nível.",
        "=========================================",
      ].join("\n");
    },

    // 9. Modais, erros e insights -------------------------------------------
    setupModals() {
      const modal = document.getElementById("modal-log");
      const open = document.getElementById("btn-open-log-modal");
      const close = document.getElementById("btn-close-modal");
      const form = document.getElementById("form-log-insight");
      if (!modal || !form) return;

      const openModal = () => {
        modal.classList.remove("hidden");
        const first = document.getElementById("log-trilha");
        if (first) first.focus();
      };
      const closeModal = () => modal.classList.add("hidden");

      if (open) open.addEventListener("click", openModal);
      if (close) close.addEventListener("click", closeModal);
      modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal(); });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const track = document.getElementById("log-trilha").value;
        const category = document.getElementById("log-categoria").value;
        const description = document.getElementById("log-desc").value.trim();
        const cause = document.getElementById("log-causa").value.trim();
        const correction = document.getElementById("log-correcao").value.trim();
        if (!description) return;

        const isInsight = category === "Insight";
        if (isInsight) {
          const entry = { trilha: track, desc: description, date: new Date().toISOString() };
          this.queue("forge_insights", entry);
          if (this.state.isOnline) {
            fetch(`${this.apiBaseUrl}/insights`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ track, description }),
            }).then(() => this.clearQueue("forge_insights")).catch(() => {});
          }
        } else {
          const entry = {
            concept_id: track,
            category,
            user_attempt: description,
            root_cause: cause || "Não identificada",
            correction: correction || "A definir na próxima revisão",
            date: new Date().toISOString(),
          };
          this.queue("forge_errors", entry);
          if (this.state.isOnline) {
            fetch(`${this.apiBaseUrl}/errors`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(entry),
            }).then(() => this.clearQueue("forge_errors")).catch(() => {});
          }
        }
        form.reset();
        closeModal();
        this.toast(isInsight ? "Insight salvo e sincronizado." : "Erro registrado no diário de patologias.");
      });
    },

    // 10. Modo Hiperfoco ----------------------------------------------------
    setupZenMode() {
      const btn = document.getElementById("zen-toggle-btn");
      if (!btn) return;
      const label = btn.querySelector(".label");
      const syncUI = () => {
        document.body.classList.toggle("zen-mode", this.state.zenMode);
        btn.setAttribute("aria-pressed", String(this.state.zenMode));
        btn.title = this.state.zenMode ? "Sair do Modo Hiperfoco" : "Ativar Modo Hiperfoco";
        if (label) label.textContent = this.state.zenMode ? "Sair do Zen" : "Modo Zen";
      };
      syncUI();
      btn.addEventListener("click", () => {
        this.state.zenMode = !this.state.zenMode;
        try { localStorage.setItem("forge_zen", this.state.zenMode ? "1" : "0"); } catch (e) { /* noop */ }
        syncUI();
        this.toast(this.state.zenMode ? "Modo Zen ativo: só o próximo passo importa." : "Modo Zen desativado.");
      });
    },

    // 11. Offline: service worker ------------------------------------------
    registerServiceWorker() {
      if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
        navigator.serviceWorker.register("sw.js").catch(() => { /* sem SW, localStorage ainda funciona */ });
      }
    },
  };

  document.addEventListener("DOMContentLoaded", () => ForgeApp.init());
  window.ForgeApp = ForgeApp;
})();
