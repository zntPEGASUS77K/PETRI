/* eslint-disable react-hooks/exhaustive-deps */
import React, { JSX, useEffect, useMemo, useRef, useState } from "react";
import "./SupermarketCashierPetriNet.css";

type Marking = [number, number, number, number]; // P1,P2,P3,P4
type TransitionKey = "T1" | "T2";

type TransitionDef = {
  key: TransitionKey;
  label: string;
  pre: number[]; // length 4
  post: number[]; // length 4
};

const PLACE_LABELS = [
  { id: "P1", label: "File d'attente" },
  { id: "P2", label: "Caisse libre" },
  { id: "P3", label: "Caisse occupée" },
  { id: "P4", label: "Clients servis" },
] as const;

const M0: Marking = [2, 1, 0, 0];

const TRANSITIONS: TransitionDef[] = [
  {
    key: "T1",
    label: "Client commence à payer",
    pre: [1, 1, 0, 0], // consomme 1 client en file et 1 caisse libre
    post: [0, 0, 1, 0], // produit 1 caisse occupée
  },
  {
    key: "T2",
    label: "Client termine et quitte",
    pre: [0, 0, 1, 0], // consomme 1 caisse occupée
    post: [0, 1, 0, 1], // produit 1 caisse libre et 1 client servi
  },
];

function isEnabled(m: Marking, t: TransitionDef): boolean {
  return t.pre.every((req, i) => m[i] >= req);
}

function fire(m: Marking, t: TransitionDef): Marking {
  const next = [...m];
  for (let i = 0; i < 4; i++) next[i] -= t.pre[i];
  for (let i = 0; i < 4; i++) next[i] += t.post[i];
  return next as Marking;
}

function eqMarking(a: Marking, b: Marking) {
  return a.every((v, i) => v === b[i]);
}

const layout = {
  places: {
    P1: { x: 110, y: 120 },
    P2: { x: 300, y: 40 },
    P3: { x: 300, y: 200 },
    P4: { x: 490, y: 120 },
  },
  transitions: {
    T1: { x: 200, y: 100, w: 20, h: 50 },
    T2: { x: 370, y: 120, w: 20, h: 50 },
  },
};

export default function SupermarketCashierPetriNet(): JSX.Element {
  const [marking, setMarking] = useState<Marking>(M0);
  const [history, setHistory] = useState<Marking[]>([M0]);
  const [lastFired, setLastFired] = useState<TransitionKey | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const timerRef = useRef<number | null>(null);
  const [firedSet, setFiredSet] = useState<Set<TransitionKey>>(new Set());

  const enabled = useMemo(() => {
    const map: Record<TransitionKey, boolean> = { T1: false, T2: false };
    for (const t of TRANSITIONS) map[t.key] = isEnabled(marking, t);
    return map;
  }, [marking]);

  const repetitive = useMemo(() => eqMarking(marking, M0), [marking]);
  const livenessObserved = firedSet.size === TRANSITIONS.length;

  useEffect(() => {
    if (!autoPlay) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = window.setInterval(() => {
      if (enabled.T1) doStep("T1");
      else if (enabled.T2) doStep("T2");
    }, 1200);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [autoPlay, enabled]);

  function doStep(key: TransitionKey) {
    const t = TRANSITIONS.find((x) => x.key === key)!;
    if (!isEnabled(marking, t)) return;
    const next = fire(marking, t);
    setMarking(next);
    setHistory((h) => [...h, next]);
    setLastFired(key);
    setFiredSet((s) => new Set(s).add(key));
  }

  function reset() {
    setMarking(M0);
    setHistory([M0]);
    setLastFired(null);
    setFiredSet(new Set());
    setAutoPlay(false);
  }

  function addClient(n = 1) {
    setMarking((m) => {
      const next: Marking = [m[0] + n, m[1], m[2], m[3]];
      setHistory((h) => [...h, next]);
      return next;
    });
  }

  const arcs = [
    { from: layout.places.P1, to: { x: layout.transitions.T1.x, y: layout.transitions.T1.y + layout.transitions.T1.h / 2 } },
    { from: layout.places.P2, to: { x: layout.transitions.T1.x, y: layout.transitions.T1.y + layout.transitions.T1.h / 2 } },
    { from: { x: layout.transitions.T1.x + layout.transitions.T1.w, y: layout.transitions.T1.y + layout.transitions.T1.h / 2 }, to: layout.places.P3 },
    { from: layout.places.P3, to: { x: layout.transitions.T2.x, y: layout.transitions.T2.y + layout.transitions.T2.h / 2 } },
    { from: { x: layout.transitions.T2.x + layout.transitions.T2.w, y: layout.transitions.T2.y + layout.transitions.T2.h / 2 }, to: layout.places.P2 },
    { from: { x: layout.transitions.T2.x + layout.transitions.T2.w, y: layout.transitions.T2.y + layout.transitions.T2.h / 2 }, to: layout.places.P4 },
  ];

  const renderArcs = () =>
    arcs.map((arc, idx) => {
      const { x: fx, y: fy } = arc.from;
      const { x: tx, y: ty } = arc.to;
      const angle = Math.atan2(ty - fy, tx - fx);
      const headLength = 10;
      const adjustedTx = tx - Math.cos(angle) * (arc.to.x === layout.transitions.T1.x || arc.to.x === layout.transitions.T2.x ? 20 : 22);
      const adjustedTy = ty - Math.sin(angle) * (arc.to.x === layout.transitions.T1.x || arc.to.x === layout.transitions.T2.x ? 20 : 22);
      const x1 = adjustedTx - headLength * Math.cos(angle - Math.PI / 6);
      const y1 = adjustedTy - headLength * Math.sin(angle - Math.PI / 6);
      const x2 = adjustedTx - headLength * Math.cos(angle + Math.PI / 6);
      const y2 = adjustedTy - headLength * Math.sin(angle + Math.PI / 6);

      return (
        <g key={idx}>
          <line x1={fx} y1={fy} x2={adjustedTx} y2={adjustedTy} className="arc" markerEnd="url(#arrowhead)" />
          <polygon points={`${adjustedTx},${adjustedTy} ${x1},${y1} ${x2},${y2}`} className="arrowhead" />
        </g>
      );
    });

  const renderPlace = (name: string, idx: number) => {
    const { x, y } = (layout.places as any)[name];
    const count = marking[idx];
    const tokens = [...Array(count)].map((_, i) => (
      <circle key={i} cx={x - 10 + i * 8} cy={y} r="5" className="token" />
    ));
    return (
      <g key={name}>
        <circle cx={x} cy={y} r="22" className="place" />
        <text x={x} y={y - 28} textAnchor="middle" className="place-label">{name}</text>
        {tokens}
      </g>
    );
  };

  const renderTransition = (t: TransitionDef) => {
    const pos = (layout.transitions as any)[t.key];
    const on = isEnabled(marking, t);
    return (
      <g key={t.key} className="cursor-pointer" onClick={() => on && doStep(t.key)}>
        <rect
          x={pos.x - pos.w / 2}
          y={pos.y - pos.h / 2}
          width={pos.w}
          height={pos.h}
          className={`transition ${on ? "transition-enabled" : ""}`}
        />
        <text x={pos.x} y={pos.y - 28} textAnchor="middle" className="transition-label">{t.key}</text>
      </g>
    );
  };

  return (
    <div className="app">
      <h1>RDP — Caisse de supermarché</h1>
      <div className="panel">
        <button onClick={() => setAutoPlay((v) => !v)}>{autoPlay ? "⏸️ Pause auto" : "▶️ Lecture auto"}</button>
        <button onClick={reset}>🔄 Réinitialiser</button>
        <button onClick={() => addClient(1)}>➕ Ajouter client</button>
      </div>

      <div className="panel">
        <div className="info-box">
          <h2>Marquage courant</h2>
          {PLACE_LABELS.map((p, i) => (
            <div key={p.id} className="place-info">
              <span className="place-name">{p.id} — {p.label}</span>
              <span className={`place-count ${marking[i] > 0 ? "active" : ""}`}>{marking[i]}</span>
            </div>
          ))}
          <div className="info-details">
            <p>Dernière transition : <span className="highlight">{lastFired ?? "—"}</span></p>
            <p>Transitions vues : <span className="highlight">{Array.from(firedSet).join(", ") || "aucune"}</span></p>
          </div>
        </div>

        <div className="svg-box">
          <h2>Visualisation schémas</h2>
          <svg width="600" height="260" className="rdp">
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" className="arrowhead" />
              </marker>
            </defs>
            {renderArcs()}
            {PLACE_LABELS.map((p, i) => renderPlace(p.id, i))}
            {TRANSITIONS.map(renderTransition)}
          </svg>
        </div>
      </div>

      <div className="panel">
        <h2>Transitions</h2>
        <div className="transitions">
          {TRANSITIONS.map((t) => (
            <button
              key={t.key}
              onClick={() => doStep(t.key)}
              disabled={!enabled[t.key]}
              className={`transition-button ${enabled[t.key] ? "" : "disabled"}`}
            >
              <span className="highlight">{t.key}</span> — {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel analysis">
        <div className="info-box">
          <h2>Historique des marquages</h2>
          <table className="history-table">
            <thead>
              <tr>
                <th>#</th>
                {PLACE_LABELS.map((p) => (
                  <th key={p.id}>{p.id}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((m, i) => (
                <tr key={i} className={i === history.length - 1 ? "current" : ""}>
                  <td>M{i}</td>
                  {m.map((v, j) => (
                    <td key={j} className={v > 0 ? "active" : ""}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="info-box">
          <h2>Analyse</h2>
          <ul>
            <li>
              <strong>Mutual exclusion (caisse libre / occupée)</strong>
              <span className={marking[1] + marking[2] <= 1 ? "success" : "error"}>
                {marking[1] + marking[2] <= 1 ? "✓ OK" : "✗ Violation"}
              </span>
            </li>
            <li>
              <strong>Répétitivité (retour à M0)</strong>
              <span className={repetitive ? "success" : ""}>{repetitive ? "✓ M = M0" : "Non atteint"}</span>
            </li>
            <li>
              <strong>Vivacité observée</strong>
              <span className={livenessObserved ? "success" : "pending"}>
                {livenessObserved ? "✓ Oui" : `En cours (${firedSet.size}/${TRANSITIONS.length})`}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}