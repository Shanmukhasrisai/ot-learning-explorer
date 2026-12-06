export type ArchitectureNode = { id: string; level: number; label: string; subtitle: string; description: string; examples: string[]; color: string; x: number; y: number };
export type ArchitectureEdge = { id: string; source: string; target: string; label: string; description: string; animated?: boolean };

export const levels = [
  { level: 5, name: "Enterprise", tag: "Business planning", color: "#8797ad", detail: "Enterprise networks and business systems. Connections to OT should be intentional and mediated." },
  { level: 4, name: "Site business", tag: "Site-wide planning", color: "#8b7ee8", detail: "Site operations planning, logistics, and business applications that exchange information with manufacturing." },
  { level: 3, name: "Site operations", tag: "Manufacturing operations", color: "#42a5a0", detail: "Manufacturing operations management, historians, and services coordinating activity across the plant." },
  { level: 2, name: "Supervisory", tag: "Area supervision", color: "#d79a45", detail: "Operator supervision and control: HMI, SCADA, and engineering workstations for a process area." },
  { level: 1, name: "Control", tag: "Basic control", color: "#d77461", detail: "Controllers and distributed control systems executing logic and managing field I/O." },
  { level: 0, name: "Process", tag: "Physical process", color: "#6aa776", detail: "The physical process itself: sensors observe conditions and actuators influence equipment." },
];

export const architectureNodes: ArchitectureNode[] = [
  { id: "erp", level: 5, label: "ERP", subtitle: "Business planning", description: "Enterprise resource planning connects business planning, supply chain, and plant-level production information.", examples: ["Planning", "Supply chain", "Business analytics"], color: "#8797ad", x: 90, y: 30 },
  { id: "dmz", level: 4, label: "Industrial DMZ", subtitle: "Controlled data exchange", description: "A buffer zone for approved services and data exchange between enterprise and operational environments.", examples: ["Data replication", "Remote access gateway", "Patch staging"], color: "#8b7ee8", x: 400, y: 30 },
  { id: "mes", level: 3, label: "MES / Historian", subtitle: "Site operations", description: "Manufacturing operations and historical process context for reporting, analysis, and coordination.", examples: ["MES", "Historian", "Operations services"], color: "#42a5a0", x: 90, y: 30 },
  { id: "scada", level: 2, label: "SCADA / HMI", subtitle: "Supervisory control", description: "Operator-facing systems provide a supervisory view of process state and control functions.", examples: ["SCADA servers", "HMI stations", "Engineering workstation"], color: "#d79a45", x: 400, y: 30 },
  { id: "plc", level: 1, label: "PLC / Controller", subtitle: "Basic control", description: "Controllers execute configured logic and communicate with field devices to control a process.", examples: ["PLC", "DCS controller", "Remote I/O"], color: "#d77461", x: 90, y: 30 },
  { id: "field", level: 0, label: "Sensors & actuators", subtitle: "Physical process", description: "Field devices measure physical conditions or make controlled changes to the process.", examples: ["Transmitters", "Valves", "Drives"], color: "#6aa776", x: 400, y: 30 },
];

export const architectureEdges: ArchitectureEdge[] = [
  { id: "erp-dmz", source: "erp", target: "dmz", label: "Business data", description: "Approved business data passes through controlled exchange services." },
  { id: "dmz-mes", source: "dmz", target: "mes", label: "Replicated data", description: "A brokered path shares selected information between the DMZ and site operations." },
  { id: "mes-scada", source: "mes", target: "scada", label: "Operations context", description: "Production context and reports can inform supervisory operations." },
  { id: "scada-plc", source: "scada", target: "plc", label: "Supervisory commands", description: "Supervisory systems exchange operator actions and process values with controllers." },
  { id: "plc-field", source: "plc", target: "field", label: "I/O signals", description: "Controllers read measurements from field devices and issue control outputs." },
];
