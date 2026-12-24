"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Background, Controls, Handle, MiniMap, Position, ReactFlow, ReactFlowProvider, type Edge, type Node, type NodeProps } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./ArchitectureInspector.css";
import { ArrowRight, ShieldCheck, X } from "lucide-react";
import { edgeDetailsMap, initialEdges, initialNodes, levels, type OTNodeDetails } from "@/data/otArchitectureData";

type OTFlowNode = Node<OTNodeDetails, "otNode">;

function OTNode({ data }: NodeProps<OTFlowNode>) {
  const color: Record<string, string> = { "Enterprise/IT": "#8797ad", DMZ: "#a391e7", Operations: "#42a5a0", Control: "#d77461", Field: "#6aa776" };
  return <div className="flow-node" style={{ borderColor: color[data.category] }}>
    <Handle type="target" position={Position.Left} />
    <span className="flow-node-dot" style={{ background: color[data.category] }} />
    <div><strong>{data.label}</strong><small>{data.purdueLevel} · {data.category}</small></div>
    <Handle type="source" position={Position.Right} />
  </div>;
}
const nodeTypes = { otNode: OTNode };
const relatedLabs: Record<string, string> = { plc: "smart-factory", rtu: "power-substation", dcs: "pipeline-station", scada: "water-plant" };

function DiagramCanvas() {
  const [selected, setSelected] = useState<OTNodeDetails | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const onNodeClick = useCallback((_: React.MouseEvent, node: OTFlowNode) => { setSelected(node.data); setSelectedEdge(null); }, []);
  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => { setSelected(null); setSelectedEdge(edge.id); }, []);
  const edgeDetail = selectedEdge ? edgeDetailsMap[selectedEdge] : null;
  const nodes = useMemo(() => initialNodes as OTFlowNode[], []);
  const edges = useMemo(() => initialEdges, []);
  return <div className="diagram-wrap ot-atlas-diagram">
    <div className="diagram-topline"><div><span className="live-dot" /> PURDUE-INSPIRED OT REFERENCE MODEL</div><span>SELECT A NODE OR CONNECTION TO EXPLORE</span></div>
    <div className="diagram-canvas ot-atlas-canvas">
      <div className="level-rail" aria-hidden="true">{levels.map((item) => <div key={item.level} className="level-mark"><b style={{ color: item.color }}>L{item.level}</b><span>{item.name}</span></div>)}</div>
      <ReactFlow<OTFlowNode, Edge> nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodeClick={onNodeClick} onEdgeClick={onEdgeClick} fitView fitViewOptions={{ padding: 0.12 }} minZoom={0.25} maxZoom={1.5} proOptions={{ hideAttribution: true }}>
        <Background color="#26323c" gap={22} size={1} /><Controls showInteractive={false} /><MiniMap nodeColor={(node) => { const detail = node.data as OTNodeDetails; return ({ "Enterprise/IT": "#8797ad", DMZ: "#a391e7", Operations: "#42a5a0", Control: "#d77461", Field: "#6aa776" })[detail.category] ?? "#8797ad"; }} maskColor="rgba(9, 15, 20, .78)" />
      </ReactFlow>
    </div>
    {(selected || edgeDetail) && <aside className="inspector ot-detail-inspector">
      <button className="inspector-close" aria-label="Close details" onClick={() => { setSelected(null); setSelectedEdge(null); }}><X size={16} /></button>
      {selected ? <>
        <div className="eyebrow">{selected.purdueLevel} · {selected.category}</div><h3>{selected.label}</h3>
        {relatedLabs[selected.id] && <Link className="button button-primary" href={`/labs/${relatedLabs[selected.id]}`}>Launch Related Lab</Link>}
        <p className="ot-short-def">{selected.shortDef}</p><p>{selected.fullExplanation}</p>
        <div className="ot-example"><strong>IN PRACTICE</strong><span>{selected.realWorldExample}</span></div>
        <div className="inspector-examples">{selected.protocols.map((protocol) => <span key={protocol}>{protocol}</span>)}</div>
        <div className="ot-code-heading"><strong>{selected.codeTitle}</strong></div><pre className="ot-code"><code>{selected.codeSample}</code></pre>
      </> : edgeDetail ? <>
        <div className="eyebrow">CONNECTION · {edgeDetail.protocol}</div><h3>{edgeDetail.source} <ArrowRight size={15} /> {edgeDetail.target}</h3>
        <p className="ot-short-def">{edgeDetail.summary}</p><p>{edgeDetail.mechanism}</p>
        <div className="ot-edge-note"><ShieldCheck size={15} /> Illustrative reference only. Confirm approved data flows and controls for the actual site.</div>
      </> : null}
    </aside>}
    <div className="diagram-legend"><span><i className="legend-line" /> Typical information flow</span><span><ShieldCheck size={14} /> Illustrative model · not a deployment blueprint</span></div>
  </div>;
}
export default function ArchitectureDiagram() { return <ReactFlowProvider><DiagramCanvas /></ReactFlowProvider>; }
