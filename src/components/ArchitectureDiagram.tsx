"use client";

import { useCallback, useMemo, useState } from "react";
import { Background, Controls, MiniMap, ReactFlow, ReactFlowProvider, type Edge, type Node, type NodeProps, Handle, Position } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowDown, ArrowRight, ShieldCheck, X } from "lucide-react";
import { architectureEdges, architectureNodes, levels, type ArchitectureNode } from "@/data/otArchitectureData";

function OTNode({ data }: NodeProps<Node<ArchitectureNode>>) {
  return <div className="flow-node" style={{ borderColor: data.color }}><Handle type="target" position={Position.Left} /><span className="flow-node-dot" style={{ background: data.color }} /><div><strong>{data.label}</strong><small>{data.subtitle}</small></div><Handle type="source" position={Position.Right} /></div>;
}
const nodeTypes = { ot: OTNode };

function DiagramCanvas() {
  const [selected, setSelected] = useState<ArchitectureNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<(typeof architectureEdges)[number] | null>(null);
  const nodes: Node<ArchitectureNode>[] = useMemo(() => architectureNodes.map((node) => ({ id: node.id, type: "ot", position: { x: node.x, y: node.y }, data: node })), []);
  const edges: Edge[] = useMemo(() => architectureEdges.map((edge) => ({ id: edge.id, source: edge.source, target: edge.target, label: edge.label, type: "smoothstep", animated: edge.animated, style: { stroke: "#7b8b9b", strokeWidth: 1.5 }, labelStyle: { fill: "#8493a3", fontSize: 10 }, labelBgStyle: { fill: "#111a22", fillOpacity: 0.96 }, labelBgPadding: [5, 3] })), []);
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node<ArchitectureNode>) => { setSelected(node.data); setSelectedEdge(null); }, []);
  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => { setSelected(null); setSelectedEdge(architectureEdges.find((item) => item.id === edge.id) ?? null); }, []);
  return <div className="diagram-wrap"><div className="diagram-topline"><div><span className="live-dot" /> PURDUE ENTERPRISE REFERENCE MODEL</div><span>SELECT A NODE OR CONNECTION TO EXPLORE</span></div><div className="diagram-canvas"><div className="level-rail" aria-hidden="true">{levels.map((item) => <div key={item.level} className="level-mark"><b style={{ color: item.color }}>L{item.level}</b><span>{item.name}</span></div>)}</div><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodeClick={onNodeClick} onEdgeClick={onEdgeClick} fitView fitViewOptions={{ padding: 0.18 }} minZoom={0.45} maxZoom={1.6} proOptions={{ hideAttribution: true }}><Background color="#26323c" gap={22} size={1} /><Controls showInteractive={false} /><MiniMap nodeColor={(node) => (node.data as ArchitectureNode).color} maskColor="rgba(9, 15, 20, .78)" /></ReactFlow></div>{(selected || selectedEdge) && <aside className="inspector"><button className="inspector-close" aria-label="Close details" onClick={() => { setSelected(null); setSelectedEdge(null); }}><X size={16} /></button>{selected ? <><div className="eyebrow">PURDUE LEVEL {selected.level}</div><h3>{selected.label}</h3><p>{selected.description}</p><div className="inspector-examples">{selected.examples.map((item) => <span key={item}>{item}</span>)}</div></> : selectedEdge ? <><div className="eyebrow">DATA FLOW</div><h3>{selectedEdge.label}</h3><p>{selectedEdge.description}</p><span className="flow-direction">{selectedEdge.source.toUpperCase()} <ArrowRight size={14} /> {selectedEdge.target.toUpperCase()}</span></> : null}</aside>}<div className="diagram-legend"><span><i className="legend-line" /> Typical information flow</span><span><ShieldCheck size={14} /> Zones should be segmented</span></div></div>;
}

export default function ArchitectureDiagram() { return <ReactFlowProvider><DiagramCanvas /></ReactFlowProvider>; }
