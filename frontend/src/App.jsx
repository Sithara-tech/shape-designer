import { useEffect, useMemo, useRef, useState } from "react";
import {
  createShape,
  deleteShape,
  fetchShapes,
  updateShape,
} from "./api/shapesApi";

const SHAPES = {
  RECTANGLE: { label: "Rectangle", defaults: { width: 100, height: 100 } },
  CIRCLE: { label: "Circle", defaults: { radius: 50 } },
  TRIANGLE: { label: "Triangle", defaults: { base: 100, height: 80 } },
};

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function dimsToDimensionData(type, dims) {
  if (type === "RECTANGLE")
    return JSON.stringify({
      width: toNumber(dims.width),
      height: toNumber(dims.height),
    });
  if (type === "CIRCLE")
    return JSON.stringify({ radius: toNumber(dims.radius) });
  if (type === "TRIANGLE")
    return JSON.stringify({
      base: toNumber(dims.base),
      height: toNumber(dims.height),
    });
  return "{}";
}

function dimensionDataToDims(type, dimensionData) {
  try {
    const obj = JSON.parse(dimensionData || "{}");
    if (type === "RECTANGLE")
      return { width: obj.width ?? 100, height: obj.height ?? 100 };
    if (type === "CIRCLE") return { radius: obj.radius ?? 50 };
    if (type === "TRIANGLE")
      return { base: obj.base ?? 100, height: obj.height ?? 80 };
  } catch {
    /**/
  }
  return SHAPES[type]?.defaults ?? {};
}

export default function App() {
  const canvasRef = useRef(null);

  const [shapeType, setShapeType] = useState("RECTANGLE");
  const [dims, setDims] = useState(SHAPES.RECTANGLE.defaults);

  const [shapes, setShapes] = useState([]);
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [shapeName, setShapeName] = useState("My Shape");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadShapes() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchShapes();
      setShapes(data);

      if (data.length && selectedShapeId == null) {
        const first = data[0];
        setSelectedShapeId(first.id);
        setShapeName(first.name);
        setShapeType(first.type);
        setDims(dimensionDataToDims(first.type, first.dimensionData));
      }
    } catch (e) {
      setError(e.message || "Failed to load shapes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShapes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedShapeId == null) setDims(SHAPES[shapeType].defaults);
  }, [shapeType, selectedShapeId]);

  const area = useMemo(() => {
    if (shapeType === "RECTANGLE")
      return toNumber(dims.width) * toNumber(dims.height);
    if (shapeType === "CIRCLE") return Math.PI * toNumber(dims.radius) ** 2;
    if (shapeType === "TRIANGLE")
      return 0.5 * toNumber(dims.base) * toNumber(dims.height);
    return 0;
  }, [shapeType, dims]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = "#3b3b3b";
    for (let x = 0; x <= W; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(W / 2, H / 2);

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#EAEAEA";
    ctx.fillStyle = "rgba(138, 92, 255, 0.22)";

    ctx.shadowColor = "rgba(138, 92, 255, 0.35)";
    ctx.shadowBlur = 18;

    if (shapeType === "RECTANGLE") {
      const w = Math.max(0, toNumber(dims.width));
      const h = Math.max(0, toNumber(dims.height));

      ctx.beginPath();
      ctx.roundRect?.(-w / 2, -h / 2, w, h, 16);
      if (!ctx.roundRect) ctx.rect(-w / 2, -h / 2, w, h);
      ctx.fill();
      ctx.stroke();
    }

    if (shapeType === "CIRCLE") {
      const r = Math.max(0, toNumber(dims.radius));
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (shapeType === "TRIANGLE") {
      const b = Math.max(0, toNumber(dims.base));
      const h = Math.max(0, toNumber(dims.height));

      const x1 = -b / 2,
        y1 = h / 2;
      const x2 = b / 2,
        y2 = h / 2;
      const x3 = 0,
        y3 = -h / 2;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }, [shapeType, dims]);

  function updateDim(key, value) {
    setDims((prev) => ({ ...prev, [key]: Math.max(0, toNumber(value, 0)) }));
  }

  function onSelectSavedShape(id) {
    const found = shapes.find((s) => String(s.id) === String(id));
    if (!found) return;
    setSelectedShapeId(found.id);
    setShapeName(found.name);
    setShapeType(found.type);
    setDims(dimensionDataToDims(found.type, found.dimensionData));
  }

  function startNewShape() {
    setSelectedShapeId(null);
    setShapeName("My Shape");
    setShapeType("RECTANGLE");
    setDims(SHAPES.RECTANGLE.defaults);
  }

  async function handleSaveNew() {
    setLoading(true);
    setError("");
    try {
      const payload = {
        name: shapeName,
        type: shapeType,
        dimensionData: dimsToDimensionData(shapeType, dims),
      };
      const created = await createShape(payload);
      await loadShapes();
      setSelectedShapeId(created.id);
    } catch (e) {
      setError(e.message || "Save failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    if (selectedShapeId == null) return;
    setLoading(true);
    setError("");
    try {
      const payload = {
        name: shapeName,
        type: shapeType,
        dimensionData: dimsToDimensionData(shapeType, dims),
      };
      await updateShape(selectedShapeId, payload);
      await loadShapes();
    } catch (e) {
      setError(e.message || "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (selectedShapeId == null) return;

    const ok = window.confirm("Delete this shape permanently?");
    if (!ok) return;

    setLoading(true);
    setError("");
    try {
      await deleteShape(selectedShapeId);
      startNewShape();
      await loadShapes();
    } catch (e) {
      setError(e.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.bgGlow1} />
      <div style={styles.bgGlow2} />
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Shape Designer</h1>
            <br />
          </div>

          <div style={styles.headerRight}>
            <button onClick={startNewShape} style={styles.btnSecondary}>
              + New
            </button>
            <button
              onClick={loadShapes}
              disabled={loading}
              style={styles.btnSecondaryDisabled(loading)}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        {error ? (
          <div style={styles.alert}>
            <div style={styles.alertTitle}>Something went wrong</div>
            <div style={styles.alertText}>{error}</div>
          </div>
        ) : null}

        <div style={styles.grid}>
          <section style={styles.card}>
            <div style={styles.cardTitleRow}>
              <div style={styles.cardTitle}>Controls</div>
              <div style={styles.badge}>
                {selectedShapeId ? `Editing #${selectedShapeId}` : "New shape"}
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Saved Shapes</label>
              <select
                value={selectedShapeId ?? ""}
                onChange={(e) => onSelectSavedShape(e.target.value)}
                style={styles.select}
              >
                <option value="">(New shape — not saved yet)</option>
                {shapes.map((s) => (
                  <option key={s.id} value={s.id}>
                    #{s.id} — {s.name} ({s.type})
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Name</label>
              <input
                value={shapeName}
                onChange={(e) => setShapeName(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Shape Type</label>
              <select
                value={shapeType}
                onChange={(e) => setShapeType(e.target.value)}
                style={styles.select}
              >
                {Object.entries(SHAPES).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.divider} />

            <div style={styles.sectionLabel}>Dimensions</div>

            {shapeType === "RECTANGLE" && (
              <>
                <Field
                  label="Width"
                  value={dims.width}
                  onChange={(v) => updateDim("width", v)}
                />
                <Field
                  label="Height"
                  value={dims.height}
                  onChange={(v) => updateDim("height", v)}
                />
              </>
            )}

            {shapeType === "CIRCLE" && (
              <Field
                label="Radius"
                value={dims.radius}
                onChange={(v) => updateDim("radius", v)}
              />
            )}

            {shapeType === "TRIANGLE" && (
              <>
                <Field
                  label="Base"
                  value={dims.base}
                  onChange={(v) => updateDim("base", v)}
                />
                <Field
                  label="Height"
                  value={dims.height}
                  onChange={(v) => updateDim("height", v)}
                />
              </>
            )}

            <div style={styles.properties}>
              <div style={styles.propertiesTitle}>Properties</div>
              <div style={styles.propertiesRow}>
                <span style={styles.propertiesKey}>Area</span>
                <span style={styles.propertiesValue}>{area.toFixed(2)}</span>
              </div>
            </div>

            <div style={styles.actions}>
              <button
                onClick={handleSaveNew}
                disabled={loading}
                style={styles.btnPrimaryDisabled(loading)}
              >
                Save New
              </button>

              <button
                onClick={handleUpdate}
                disabled={loading || selectedShapeId == null}
                style={styles.btnSecondaryDisabled(
                  loading || selectedShapeId == null,
                )}
              >
                Update
              </button>

              <button
                onClick={handleDelete}
                disabled={loading || selectedShapeId == null}
                style={styles.btnDangerDisabled(
                  loading || selectedShapeId == null,
                )}
              >
                Delete
              </button>
            </div>
          </section>

          <section style={styles.card}>
            <div style={styles.cardTitleRow}>
              <div style={styles.cardTitle}>Canvas Preview</div>
            </div>

            <div style={styles.canvasWrap}>
              <canvas
                ref={canvasRef}
                width={720}
                height={460}
                style={styles.canvas}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div style={styles.fieldRow}>
      <div style={styles.fieldLabel}>{label}</div>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.fieldInput}
      />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "90vh",
    minWidth: "201.7vh",
    padding: 24,
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    color: "#EDEDED",
    background:
      "radial-gradient(1200px 800px at 20% 10%, #1a1630 0%, #0b0b10 55%, #07070a 100%)",
    position: "relative",
    overflow: "hidden",
  },

  bgGlow1: {
    position: "absolute",
    inset: "auto auto -200px -200px",
    width: 520,
    height: 520,
    background:
      "radial-gradient(circle, rgba(138,92,255,.35), transparent 60%)",
    filter: "blur(10px)",
    pointerEvents: "none",
  },

  bgGlow2: {
    position: "absolute",
    inset: "-180px -220px auto auto",
    width: 560,
    height: 560,
    background: "radial-gradient(circle, rgba(0,180,255,.25), transparent 60%)",
    filter: "blur(10px)",
    pointerEvents: "none",
  },

  header: {
    position: "relative",
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    alignItems: "flex-end",
    marginBottom: 18,
  },

  kicker: { fontSize: 12, letterSpacing: 0.7, opacity: 0.8 },
  title: { margin: "4px 0 4px", fontSize: 34, letterSpacing: -0.6 },
  subtitle: { margin: 0, opacity: 0.82, maxWidth: 720 },

  headerRight: { display: "flex", gap: 10, alignItems: "center" },

  alert: {
    position: "relative",
    background: "rgba(255, 70, 70, 0.10)",
    border: "1px solid rgba(255, 70, 70, 0.35)",
    padding: 12,
    borderRadius: 14,
    marginBottom: 16,
    backdropFilter: "blur(8px)",
  },
  alertTitle: { fontWeight: 800, marginBottom: 4 },
  alertText: { opacity: 0.9 },

  grid: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "380px 1fr",
    gap: 16,
    alignItems: "start",
  },

  card: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 18,
    padding: 16,
    backdropFilter: "blur(10px)",
    boxShadow: "0 14px 30px rgba(0,0,0,0.35)",
  },

  cardTitleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardTitle: { fontWeight: 900, letterSpacing: 0.2 },
  miniNote: { fontSize: 12, opacity: 0.75 },

  badge: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    background: "rgba(138, 92, 255, 0.18)",
    border: "1px solid rgba(138, 92, 255, 0.35)",
  },

  formGroup: { marginBottom: 12 },
  label: {
    display: "block",
    fontWeight: 700,
    fontSize: 13,
    marginBottom: 6,
    opacity: 0.9,
  },

  input: {
    width: "93%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(0,0,0,0.28)",
    color: "#fff",
    outline: "none",
  },

  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(0,0,0,0.28)",
    color: "#fff",
    outline: "none",
  },

  divider: {
    height: 1,
    background: "rgba(255,255,255,0.12)",
    margin: "14px 0",
  },

  sectionLabel: { fontWeight: 800, opacity: 0.9, marginBottom: 10 },

  fieldRow: {
    display: "grid",
    gridTemplateColumns: "1fr 140px",
    gap: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  fieldLabel: { opacity: 0.9 },
  fieldInput: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(0,0,0,0.28)",
    color: "#fff",
    outline: "none",
    textAlign: "right",
  },

  properties: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    background:
      "linear-gradient(135deg, rgba(138,92,255,0.22), rgba(0,180,255,0.10))",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  propertiesTitle: { fontWeight: 900, marginBottom: 8 },
  propertiesRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  propertiesKey: { opacity: 0.85 },
  propertiesValue: { fontWeight: 900, fontSize: 18 },

  actions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 10,
    marginTop: 14,
  },

  btnPrimaryDisabled: (disabled) => ({
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(138,92,255,0.55)",
    background: disabled ? "rgba(138,92,255,0.18)" : "rgba(138,92,255,0.85)",
    color: "#fff",
    fontWeight: 900,
    cursor: disabled ? "not-allowed" : "pointer",
  }),

  btnSecondary: {
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(255,255,255,0.06)",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },

  btnSecondaryDisabled: (disabled) => ({
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: disabled ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.06)",
    color: "#fff",
    fontWeight: 800,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.65 : 1,
  }),

  btnDangerDisabled: (disabled) => ({
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255, 80, 80, 0.35)",
    background: disabled ? "rgba(255,80,80,0.10)" : "rgba(255,80,80,0.85)",
    color: "#fff",
    fontWeight: 900,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.65 : 1,
  }),

  helpText: { marginTop: 10, fontSize: 12, opacity: 0.75 },

  canvasWrap: {
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(0,0,0,0.30)",
    padding: 12,
  },
  canvas: {
    width: "100%",
    height: "auto",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.08)",
    display: "block",
  },

  canvasFooter: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 10,
    opacity: 0.75,
    fontSize: 12,
  },
  canvasFooterItem: { display: "flex", alignItems: "center", gap: 8 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    background: "rgba(138,92,255,0.95)",
  },

  container: {
    maxWidth: 1150,
    width: "100%",
    margin: "0 auto",
  },
};
