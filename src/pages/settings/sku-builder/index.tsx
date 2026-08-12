import React, { useState, useEffect } from 'react';
import Switch from '@mui/material/Switch';
import WebButton from 'src/componets/Button';
import TccSelect from 'src/customComponents/Form-Elements/select';
import { Card, Divider } from '@mui/material';
import { ProductTypes } from 'src/utils/constant';
import { SKU_BUILDER, SKU_BUILDER_UPDATE } from 'src/services/AdminServices';
import {
  RingConfiguratorSkuBuilder,
  ThreeStoneConfiguratorSkuBuilder,
  EternityBandConfiguratorSkuBuilder,
  BraceletConfiguratorSkuBuilder,
  StudConfiguratorSkuBuilder,
  PendantConfiguratorSkuBuilder,
  ProductTypes as ProductTypeEnum,
} from 'src/data/enum';
import toast from 'react-hot-toast';

const T = {
  bg: "#f4f6fa",
  card: "#ffffff",
  border: "#e5e9f0",
  accent: "#e8942e",
  accentLight: "#fef5ea",
  nav: "#1a3353",
  text: "#1a2332",
  sub: "#6b7a90",
  muted: "#98a5b8",
};

const SKU_BUILDER_ENUM_MAP: Record<string, Record<string, string>> = {
  [ProductTypeEnum.RingConfigurator]: RingConfiguratorSkuBuilder,
  [ProductTypeEnum.ThreeStoneConfigurator]: ThreeStoneConfiguratorSkuBuilder,
  [ProductTypeEnum.EternityBandConfigurator]: EternityBandConfiguratorSkuBuilder,
  [ProductTypeEnum.BraceletConfigurator]: BraceletConfiguratorSkuBuilder,
  [ProductTypeEnum.StudConfigurator]: StudConfiguratorSkuBuilder,
  [ProductTypeEnum.PendantConfigurator]: PendantConfiguratorSkuBuilder,
};

const COMMON_SEPARATORS = ["-", "_", ".", "/", "|", "~", "::"];
const SEP_LABELS: any = { "-": "Hyphen", "_": "Underscore", ".": "Dot", "/": "Slash", "|": "Pipe", "~": "Tilde", "::": "Double colon" };


type SegmentValue = { code: string; label: string; selected: boolean };
type Segment = {
  id: string;
  name: string;
  enabled: boolean;
  disabled: boolean;
  sepAfter: boolean;
  sepChar: string;
  master_data: SegmentValue[];
};

const getSelected: any = (seg: Segment) => seg?.master_data?.find(v => v.selected) || seg.master_data?.[0];

export default function App() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [editCell, setEditCell] = useState<{ segId: string; valIdx: number } | null>(null);
  const [editCode, setEditCode] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [editSepId, setEditSepId] = useState<string | null>(null);
  const [sepAnchorRect, setSepAnchorRect] = useState<DOMRect | null>(null);
  const [selectedProductType, setSelectedProductType] = useState<string>(ProductTypes[0].id);

  const enabled = segments.filter(s => s.enabled);

  // API Call

  const allSkuListApi = async () => {
    try {
      const data = await SKU_BUILDER(selectedProductType);
      if (data?.code === 200) {
        const skuEnumValues = new Set(
          Object.values(SKU_BUILDER_ENUM_MAP[selectedProductType] || {})
        );
        setSegments(data?.data?.map((seg: any, i: number) => {
          const inEnum = skuEnumValues.size > 0 && skuEnumValues.has(seg.attribute_key);
          return {
            ...seg,
            sepAfter: true,
            sepChar: seg?.separator || COMMON_SEPARATORS[0],
            enabled: inEnum ? true : seg.is_active === "1",
            disabled: inEnum,
            sort_order: i + 1,
          };
        }));
      }else {
        toast.error(data?.message || "Failed to fetch SKU Builder data");
      }

    } catch (error) {
      console.error("Error fetching SKU Builder data:", error);
    }
  }

  // Edit SKU builder API call 

  const editSkuBuilderApi = async () => {
    try {
      const payload = {
        data: segments.map((seg: any) => ({
          id: seg.id,
          name: seg.name,
          attribute_key: seg.attribute_key,
          sort_order: seg?.sort_order,
          separator: seg?.sepChar || "",
          is_active: seg.enabled ? "1" : "0",
          master_data: seg.master_data.map((v: any) => ({
            ...v,
            replace_value: v.replace_value || v.code
          }))
        }))
      }

      const data = await SKU_BUILDER_UPDATE(selectedProductType, payload);
      if (data?.code === 200) {
        toast.success(data?.message || "SKU Builder updated successfully");
        allSkuListApi()
      }else {
        toast.error(data?.message || "Failed to update SKU Builder");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to update SKU Builder");
    }
  }

  useEffect(() => {
    if (selectedProductType) {
      allSkuListApi();
    }
  }, [selectedProductType])

  const buildSKU = () => {
    let sku: any = "";
    enabled.forEach((s: any, i: number) => {
      sku += getSelected(s)?.replace_value;
      if (i < enabled.length - 1) sku += s.sepChar || COMMON_SEPARATORS[0];
    });
    return sku;
  };

  const sku = buildSKU();

  const drop = (idx: number) => {
    if (dragIdx === null || dragIdx === idx) { setDragIdx(null); setOverIdx(null); return; }
    const u = [...segments];
    const [m] = u.splice(dragIdx, 1);
    u.splice(idx, 0, m);
    // Update sort_order after reordering
    const updated = u.map((seg, i) => ({ ...seg, sort_order: i + 1 }));
    setSegments(updated);
    setDragIdx(null);
    setOverIdx(null);
  };

  const startEdit = (segId: string, valIdx: number, code: string) => { setEditCell({ segId, valIdx }); setEditCode(code); };

  const commitEdit = () => {
    if (!editCell || !editCode.trim()) { setEditCell(null); return; }
    setSegments(s => s.map(seg => seg.id === editCell.segId
      ? { ...seg, master_data: seg.master_data.map((v, i) => i === editCell.valIdx ? { ...v, replace_value: editCode.trim() } : v) }
      : seg));
    setEditCell(null);
  };

  const setSepChar = (id: string, char: string) => { setSegments(s => s.map(x => x.id === id ? { ...x, sepChar: char, sepAfter: true } : x)); setEditSepId(null); };
  const toggleSeg = (id: string) => setSegments(s => s.map((x: any) => x.id === id ? { ...x, enabled: !x.enabled } : x));
  const selectVal = (segId: string, vi: number) => setSegments(s => s.map(seg => seg.id === segId ? { ...seg, master_data: seg.master_data.map((v, i) => ({ ...v, selected: i === vi })) } : seg));

  const copySKU = () => { navigator.clipboard.writeText(sku).catch(() => { }); setCopied(true); setTimeout(() => setCopied(false), 1400); };

  const handleSave = () => {
    editSkuBuilderApi();
  }


  return (
    <Card sx={{ p: 4 }}>
      {/* Refined Top Header - Now the only navigation point */}
      <main>
        <div style={{ marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: 'text.primary' }}>SKU Builder</h1>
            <p style={{ fontSize: 12, color: 'text.secondary', marginTop: 4 }}>Define your jewelry SKU structure by ordering segments and choosing separators.</p>
          </div>
        </div>

        <Divider style={{ marginBottom: 20 }} />

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}>
          <div style={{ width: '50%' }}>
            <TccSelect
              sx={{ mb: 4 }}
              fullWidth
              inputLabel="Select Product Type"
              label='Select Product Type'
              value={selectedProductType || ProductTypes[0].id}
              id='controlled-select'
              onChange={(event: any) => setSelectedProductType(event.target.value)}
              title='name'
              Options={ProductTypes?.map((data: any) => ({ id: data.id, name: data.label, value: data.value })) || []}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {/* <button style={{ background: 'transparent', color: 'text.primary', border: `1px solid text.primary`, padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Export CSV</button> */}
            <WebButton variant='contained' onClick={handleSave} style={{ background: 'text.primary', color: "#fff", border: "none", padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer shadow-lg" }}>Save</WebButton>
          </div>
        </div>

        {/* Global SKU Preview Card */}

        <div style={{ background: T.card, borderRadius: 20, border: `1px solid ${T.border}`, padding: "28px", marginBottom: 32, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: 'text.secondary', letterSpacing: ".1em", textTransform: "uppercase" }}>Current Logic Output</span>
            <div style={{ display: "flex", gap: 16, fontSize: 11, color: 'text.secondary', fontWeight: 500 }}>
              <span style={{ display: 'flex', gap: 4 }}>Chars: <b style={{ color: 'text.primary' }}>{sku.length}</b></span>
              <span style={{ display: 'flex', gap: 4 }}>Segments: <b style={{ color: 'text.primary' }}>{enabled.length}</b></span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: 'space-between', gap: 12, background: '#f8fafc', padding: '10px 16px', borderRadius: 12, border: '1px inset rgba(0,0,0,0.02)' }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: 'text.primary', letterSpacing: "-0.01em", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sku}</span>
            <button onClick={copySKU} style={{
              padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600,
              cursor: "pointer", transition: "all .2s", flexShrink: 0,
              border: copied ? "none" : `1px solid ${T.border}`,
              background: copied ? "#10b981" : T.card, color: copied ? "#fff" : 'black',
              boxShadow: copied ? '0 4px 12px rgba(16,185,129,0.2)' : '0 2px 4px rgba(0,0,0,0.02)'
            }}>{copied ? "✓ Copied" : "Copy SKU"}</button>
          </div>
        </div>

        {/* Builder Table */}
        <div style={{ background: T.card, borderRadius: 20, border: `1px solid ${T.border}`, overflow: "hidden", boxShadow: '0 4px 20px rgba(0,0,0,0.03)', width: '100%' }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px 120px 3fr 2fr 1fr 80px", gap: 0, padding: "10px", borderBottom: `1px solid ${T.border}`, background: "#fafbfc", fontSize: 10, fontWeight: 700, color: 'text.secondary', letterSpacing: ".06em", textTransform: "uppercase", alignItems: "center", width: '100%' }}>
            <span></span> <span>Pos</span><span>Segment Name</span><span>Value Code</span><span>Separator</span><span>Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            {segments?.map((seg: any, idx: number) => {
              const isExp = expandedId === seg.id;
              const isDrag = dragIdx === idx;
              const isOver = overIdx === idx && dragIdx !== null && dragIdx !== idx;
              const sel: any = getSelected(seg);
              const isSepEdit = editSepId === seg.id;
              const isLastRow = idx === segments.length - 1;

              return (
                <div key={seg.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <div
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={e => { e.preventDefault(); setOverIdx(idx); }}
                    onDrop={() => drop(idx)}
                    onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                    style={{
                      display: "grid", gridTemplateColumns: "60px 120px 3fr 2fr 1fr 80px",
                      gap: 0, padding: "14px 10px 14px 10px", alignItems: "center",
                      background: isDrag ? "#f1f5f9" : isOver ? "#eff6ff" : "transparent",
                      borderLeft: isOver ? `4px solid ${T.nav}` : "4px solid transparent",
                      opacity: isDrag ? .4 : seg.enabled ? 1 : 1, cursor: "grab", transition: "all .15s ease",
                      width: '100%'
                    }}>
                    <div style={{ color: "#cbd5e1", display: "flex", justifyContent: 'center' }}>
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" /></svg>
                    </div>

                    <div style={{ fontSize: 11, fontWeight: 700, color: 'text.secondary' }}>{idx + 1}</div>

                    <button onClick={() => setExpandedId(isExp ? null : seg.id)} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 6, background: isExp ? T.nav : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ transition: "transform .25s", transform: isExp ? "rotate(90deg)" : "rotate(0)" }}>
                          <path d="M3.5 2l3 3-3 3" stroke={isExp ? "#fff" : T.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'text.primary' }}>{seg.name}</span>
                      <span style={{ fontSize: 10, color: 'text.secondary', background: '#f1f5f9', padding: '2px 8px', borderRadius: 6, fontWeight: 600 }}>{seg?.master_data?.length}</span>
                    </button>

                    {/* Value Code Display */}
                    <div style={{ display: 'flex', width: '100%' }}>
                      {editCell?.segId === seg.id && editCell?.valIdx === seg.master_data.findIndex((v: any) => v.selected) ? (
                        <input value={editCode} onChange={e => setEditCode(e.target.value)} autoFocus onBlur={commitEdit} onKeyDown={e => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") setEditCell(null); }} style={{ fontSize: 12, fontWeight: 700, padding: "4px 8px", borderRadius: 6, border: `1px solid text.primary`, background: "#fff", color: 'text.primary', width: "80%", outline: "none" }} />
                      ) : (
                        <button onClick={() => startEdit(seg.id, seg.master_data.findIndex((v: any) => v?.selected), sel?.replace_value)} className="hover-target" style={{ fontSize: 12, fontWeight: 700, padding: "4px 8px", borderRadius: 6, border: `1px solid ${T.border}`, background: "#fff", color: 'text.primary', cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: 'all 0.2s', width: "80%" }}>
                          {sel?.replace_value} <svg width="10" height="10" viewBox="0 0 12 12" fill="none" style={{ opacity: .4 }}><path d="M8.5 1.5l2 2-6 6H2.5V7.5l6-6z" stroke="currentColor" strokeWidth="1.5" /></svg>
                        </button>
                      )}
                    </div>

                    {/* Separator Selector */}
                    <div style={{ position: "relative" }}>
                      {!isLastRow ? (
                        <button
                          onClick={(e) => {
                            if (isSepEdit) {
                              setEditSepId(null);
                              setSepAnchorRect(null);
                            } else {
                              setEditSepId(seg.id);
                              setSepAnchorRect((e.currentTarget as HTMLElement).getBoundingClientRect());
                            }
                          }}
                          style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600, transition: "all .15s", border: 'none', background: "#eff6ff", color: 'text.primary', boxShadow: '0 0 0 1px #e5e9f0' }}>
                          <span>{seg.sepChar || COMMON_SEPARATORS[0]}</span>
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ opacity: 0.6 }}><path d="M2.5 4l2.5 2 2.5-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                        </button>
                      ) : <span style={{ fontSize: 10, color: 'text.secondary', fontWeight: 600, marginLeft: 10 }}>FINAL</span>}

                      {isSepEdit && sepAnchorRect && (() => {
                        const dropdownHeight = 220;
                        const spaceBelow = window.innerHeight - sepAnchorRect.bottom;
                        const openAbove = spaceBelow < dropdownHeight;
                        const dropdownStyle: React.CSSProperties = {
                          position: "fixed",
                          left: sepAnchorRect.left,
                          background: T.card,
                          borderRadius: 12,
                          border: `1px solid ${T.border}`,
                          boxShadow: "0 10px 30px rgba(0,0,0,.12)",
                          padding: 8,
                          zIndex: 1300,
                          minWidth: 200,
                          ...(openAbove
                            ? { bottom: window.innerHeight - sepAnchorRect.top + 8 }
                            : { top: sepAnchorRect.bottom + 8 }),
                        };
                        return (
                          <>
                            <div style={{ position: "fixed", inset: 0, zIndex: 1299 }} onClick={() => { setEditSepId(null); setSepAnchorRect(null); }} />
                            <div style={dropdownStyle}>
                              {COMMON_SEPARATORS?.map(ch => (
                                <button key={ch} onClick={() => setSepChar(seg.id, ch)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "6px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, textAlign: "left", transition: "background .1s", background: seg.sepChar === ch ? "#eff6ff" : "transparent", color: 'text.primary', fontWeight: seg.sepChar === ch ? 700 : 500 }}>
                                  <span style={{ width: 18, textAlign: "center", fontSize: 13, fontWeight: 700, color: 'text.primary' }}>{ch}</span> {SEP_LABELS[ch]}
                                </button>
                              ))}
                            </div>
                          </>
                        );
                      })()}
                    </div>

                    {/* Active Toggle */}
                    <Switch
                      checked={seg.enabled}
                      onChange={() => toggleSeg(seg.id)}
                      size="small"
                      color="primary"
                      disabled={seg.disabled}
                      inputProps={{ 'aria-label': seg.enabled ? 'Disable segment' : 'Enable segment' }}
                    />
                  </div>

                  {/* Expanded Values View */}
                  {isExp && (
                    <div style={{ padding: "12px 24px 24px 102px", background: "#f8fafc" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 350 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', marginBottom: 2 }}>Segment Values</div>
                        {seg?.master_data?.map((v: any, vi: any) => (
                          <div key={vi} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 8, background: v?.selected ? "#fff" : "transparent", border: v?.selected ? `1px solid text.primary` : `1px solid ${T.border}`, boxShadow: v?.selected ? '0 2px 6px rgba(0,0,0,0.03)' : 'none' }}>
                            <button onClick={() => selectVal(seg?.id ?? "", vi)} style={{ width: 14, height: 14, borderRadius: "50%", padding: 0, cursor: "pointer", border: v?.selected ? `4px solid black` : `1px solid ${T.border}`, background: "#fff", transition: 'all 0.2s' }} />
                            <input
                              value={v?.replace_value ?? ""}
                              onChange={e => {
                                const newValue = e.target.value;
                                setSegments(prev => prev.map(sg => (sg?.id === seg?.id)
                                  ? { ...sg, master_data: (sg.master_data || []).map((vv, vvi) => vvi === vi ? { ...vv, replace_value: newValue } : vv) }
                                  : sg
                                ));
                              }}
                              style={{ fontSize: 11, fontWeight: 700, width: 100, borderRadius: 4, border: `1px solid ${T.border}`, padding: '2px 6px', color: 'text.primary', background: '#fff' }}
                            />
                            <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: 'text.secondary' }}>{v?.name ?? ""}</span>
                            {v?.selected && <span style={{ fontSize: 9, fontWeight: 700, color: 'text.primary', background: "#eff6ff", padding: "2px 7px", borderRadius: 4 }}>ACTIVE</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <style>{`
        * { box-sizing: border-box; transition: color 0.15s, background-color 0.15s; }
        body { margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
        button:hover { filter: brightness(0.95); transform: translateY(-1px); }
        button:active { transform: translateY(0px); }
        .hover-target:hover { border-color: ${T.nav} !important; background-color: #f8fafc !important; }
        input:focus { outline: none; box-shadow: 0 0 0 3px ${T.nav}20; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; border: 2px solid ${T.bg}; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </Card>
  );
}