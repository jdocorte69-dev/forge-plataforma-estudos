/* ============================================================
   FORGE 10.0 — whiteboard.js
   Quadro branco vetorial 2D. Traços são serializados como JSON de
   vetores (não DataURL) para respeitar o limite de 5 MB do
   localStorage. Persistência em state.whiteboardSnapshots[topic].
   ============================================================ */

(function (global) {
  "use strict";

  const TOOLS = ["pen", "line", "rect", "circle", "eraser", "text"];
  const MAX_STROKES = 1200;
  const MAX_POINTS = 3000;
  const MAX_SNAPSHOT_BYTES = 180000;

  function clamp(value, min, max) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
  }

  function storage() {
    return global.Storage || null;
  }

  class WhiteboardEngine {
    constructor(canvasElement, options = {}) {
      if (!canvasElement || typeof canvasElement.getContext !== "function") {
        throw new Error("WhiteboardEngine exige um elemento canvas 2D");
      }
      this.canvas = canvasElement;
      this.ctx = canvasElement.getContext("2d");
      this.topic = String(options.topic || "geral");
      this.color = options.color || "#e8edf6";
      this.width = clamp(options.width || 2, 1, 24);
      this.tool = TOOLS.includes(options.tool) ? options.tool : "pen";
      this.strokes = [];
      this.redoStack = [];
      this.current = null;
      this.isDrawing = false;
      this.bound = {};
      this.initEvents();
      this.render();
    }

    initEvents() {
      const c = this.canvas;
      this.bound.down = event => {
        if (event.button !== undefined && event.button !== 0) return;
        const point = this.pointFromEvent(event);
        this.isDrawing = true;
        this.current = {
          id: `stroke-${Date.now()}-${this.strokes.length}`,
          tool: this.tool,
          color: this.tool === "eraser" ? "#0b0f19" : this.color,
          width: this.tool === "eraser" ? this.width * 4 : this.width,
          points: [[point.x, point.y]],
          at: new Date().toISOString()
        };
        if (c.setPointerCapture && event.pointerId !== undefined) {
          try { c.setPointerCapture(event.pointerId); } catch (e) { /* capture opcional */ }
        }
        event.preventDefault();
      };
      this.bound.move = event => {
        if (!this.isDrawing || !this.current) return;
        const point = this.pointFromEvent(event);
        const last = this.current.points[this.current.points.length - 1];
        if (last && Math.abs(last[0] - point.x) + Math.abs(last[1] - point.y) < 1) return;
        if (this.current.points.length >= MAX_POINTS) return;
        this.current.points.push([point.x, point.y]);
        this.render();
        event.preventDefault();
      };
      this.bound.up = event => {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        if (this.current) {
          if (this.current.tool === "text") {
            const label = String(event?.promptText ?? global.prompt("Texto do quadro:") ?? "").slice(0, 200);
            this.current.text = label;
            this.current.points = [this.current.points[0]];
          }
          if (this.current.points.length) {
            this.strokes.push(this.current);
            if (this.strokes.length > MAX_STROKES) this.strokes.shift();
            this.redoStack.length = 0;
          }
          this.current = null;
          this.render();
        }
      };
      c.addEventListener("pointerdown", this.bound.down);
      c.addEventListener("pointermove", this.bound.move);
      c.addEventListener("pointerup", this.bound.up);
      c.addEventListener("pointercancel", this.bound.up);
    }

    destroy() {
      const c = this.canvas;
      c.removeEventListener("pointerdown", this.bound.down);
      c.removeEventListener("pointermove", this.bound.move);
      c.removeEventListener("pointerup", this.bound.up);
      c.removeEventListener("pointercancel", this.bound.up);
    }

    pointFromEvent(event) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / (rect.width || this.canvas.width || 1);
      const scaleY = this.canvas.height / (rect.height || this.canvas.height || 1);
      return {
        x: Number(((event.clientX - rect.left) * scaleX).toFixed(2)),
        y: Number(((event.clientY - rect.top) * scaleY).toFixed(2))
      };
    }

    setTool(tool) { if (TOOLS.includes(tool)) this.tool = tool; return this.tool; }
    setColor(color) { this.color = String(color || "#e8edf6").slice(0, 32); return this.color; }
    setWidth(width) { this.width = clamp(width, 1, 24); return this.width; }
    setTopic(topic) { this.topic = String(topic || "geral").slice(0, 160); return this.topic; }

    drawStroke(stroke) {
      const ctx = this.ctx;
      const pts = Array.isArray(stroke.points) ? stroke.points : [];
      if (!pts.length) return;
      ctx.save();
      ctx.strokeStyle = stroke.color || "#e8edf6";
      ctx.lineWidth = clamp(stroke.width || 2, 1, 48);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      if (stroke.tool === "pen" || stroke.tool === "eraser") {
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      } else if (stroke.tool === "line") {
        const end = pts[pts.length - 1];
        ctx.lineTo(end[0], end[1]);
      } else if (stroke.tool === "rect") {
        const end = pts[pts.length - 1];
        ctx.rect(pts[0][0], pts[0][1], end[0] - pts[0][0], end[1] - pts[0][1]);
      } else if (stroke.tool === "circle") {
        const end = pts[pts.length - 1];
        const cx = (pts[0][0] + end[0]) / 2;
        const cy = (pts[0][1] + end[1]) / 2;
        const r = Math.hypot(end[0] - cx, end[1] - cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      ctx.stroke();
      if (stroke.tool === "text" && stroke.text) {
        ctx.fillStyle = stroke.color || "#e8edf6";
        ctx.font = "16px ui-monospace, monospace";
        ctx.fillText(stroke.text, pts[0][0], pts[0][1]);
      }
      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (const stroke of this.strokes) this.drawStroke(stroke);
      if (this.current) this.drawStroke(this.current);
    }

    undo() {
      const last = this.strokes.pop();
      if (!last) return false;
      this.redoStack.push(last);
      this.render();
      return true;
    }

    redo() {
      const next = this.redoStack.pop();
      if (!next) return false;
      this.strokes.push(next);
      this.render();
      return true;
    }

    clear() {
      if (!this.strokes.length) return false;
      this.redoStack = this.strokes.slice().reverse();
      this.strokes = [];
      this.render();
      return true;
    }

    serialize() {
      return {
        version: 1,
        topic: this.topic,
        strokes: this.strokes.map(s => ({
          id: s.id, tool: s.tool, color: s.color, width: s.width,
          points: s.points.map(p => [p[0], p[1]]),
          ...(s.text ? { text: s.text } : {}),
          at: s.at
        })),
        updatedAt: new Date().toISOString(),
        serialization: "json-vector"
      };
    }

    bytes() {
      return new TextEncoder().encode(JSON.stringify(this.serialize())).length;
    }

    load(snapshot) {
      const data = typeof snapshot === "string" ? JSON.parse(snapshot) : snapshot;
      if (!data || !Array.isArray(data.strokes)) return false;
      this.topic = String(data.topic || this.topic).slice(0, 160);
      this.strokes = data.strokes.slice(-MAX_STROKES).filter(s => Array.isArray(s.points)).map(s => ({
        id: String(s.id || `restored-${Math.random().toString(36).slice(2)}`),
        tool: TOOLS.includes(s.tool) ? s.tool : "pen",
        color: String(s.color || "#e8edf6").slice(0, 32),
        width: clamp(s.width || 2, 1, 48),
        points: s.points.slice(-MAX_POINTS).map(p => [Number(p[0]) || 0, Number(p[1]) || 0]),
        ...(s.text ? { text: String(s.text).slice(0, 200) } : {}),
        at: String(s.at || "")
      }));
      this.redoStack = [];
      this.render();
      return true;
    }

    save(topic = this.topic) {
      const manager = storage();
      const s = manager && manager.get ? manager.get() : null;
      if (!s) return { ok: false, reason: "storage-indisponível" };
      const snapshot = this.serialize();
      snapshot.topic = String(topic).slice(0, 160);
      const size = new TextEncoder().encode(JSON.stringify(snapshot)).length;
      if (size > MAX_SNAPSHOT_BYTES) return { ok: false, reason: "snapshot-acima-do-limite", bytes: size };
      s.whiteboardSnapshots = s.whiteboardSnapshots && typeof s.whiteboardSnapshots === "object" ? s.whiteboardSnapshots : {};
      s.whiteboardSnapshots[snapshot.topic] = snapshot;
      if (manager.save) manager.save(s);
      return { ok: true, bytes: size, topic: snapshot.topic };
    }

    restore(topic = this.topic) {
      const manager = storage();
      const s = manager && manager.get ? manager.get() : null;
      const snapshot = s?.whiteboardSnapshots?.[String(topic)];
      return snapshot ? this.load(snapshot) : false;
    }

    exportJSON(topic = this.topic) {
      return JSON.stringify({ ...this.serialize(), topic: String(topic).slice(0, 160) }, null, 2);
    }
  }

  const api = { WhiteboardEngine, TOOLS, MAX_SNAPSHOT_BYTES };
  global.WhiteboardV10 = api;
  global.WhiteboardEngine = global.WhiteboardEngine || api.WhiteboardEngine;
})(typeof window !== "undefined" ? window : globalThis);
