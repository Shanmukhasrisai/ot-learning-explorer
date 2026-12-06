import type { Edge, Node } from "@xyflow/react";

export type OTCategory = "Enterprise/IT" | "DMZ" | "Operations" | "Control" | "Field";
export interface OTNodeDetails {
  id: string;
  label: string;
  purdueLevel: string;
  category: OTCategory;
  shortDef: string;
  fullExplanation: string;
  realWorldExample: string;
  codeTitle: string;
  codeSample: string;
  protocols: string[];
}
export interface OTEdgeDetails {
  id: string;
  source: string;
  target: string;
  protocol: string;
  summary: string;
  mechanism: string;
}

export const otNodeDetailsMap: Record<string, OTNodeDetails> = {
  ics: {
    id: "ics", label: "ICS Overview Zone", purdueLevel: "Level 3.5 / 4", category: "Enterprise/IT",
    shortDef: "Industrial Control Systems: the hardware and software used to monitor and control physical processes.",
    fullExplanation: "ICS is an umbrella term covering SCADA, DCS, PLCs, RTUs, and field instrumentation. Industrial environments commonly prioritize safety and availability alongside integrity and confidentiality; priorities depend on the process and its hazards.",
    realWorldExample: "A municipal smart grid combines substation RTUs, regional SCADA servers, and automated load-management equipment across a metropolitan area.",
    codeTitle: "OT security priority considerations", codeSample: `// A practical OT risk review considers:
1. SAFETY       -> Could this affect people or the environment?
2. AVAILABILITY -> Could the process stop or become unstable?
3. INTEGRITY    -> Could readings or setpoints be changed?
4. CONFIDENTIALITY -> Could sensitive recipes or telemetry be exposed?

// Validate timing requirements against the actual process and vendor design.`,
    protocols: ["OPC UA", "MQTT", "DNP3", "Modbus TCP"]
  },
  firewall: {
    id: "firewall", label: "Industrial Firewall / DMZ", purdueLevel: "Level 3.5 / 4", category: "DMZ",
    shortDef: "A security boundary that mediates approved communication between enterprise IT and operational OT zones.",
    fullExplanation: "An industrial DMZ provides a controlled buffer for services and data exchange. Firewalls enforce documented allow-lists; protocol inspection can add context, but secure architecture also depends on segmentation, monitoring, and carefully managed access.",
    realWorldExample: "A utility exposes a read-only historian replica in its DMZ for business reporting, without providing a direct route from the billing network to substation controllers.",
    codeTitle: "Illustrative firewall allow-list (not a device configuration)", codeSample: `# Example policy intent — adapt and validate with the site owner
RULE 101: PERMIT TCP
  SRC: OT-HISTORIAN
  DST: DMZ-HISTORIAN-MIRROR
  SERVICE: APPROVED_REPLICATION
  INSPECTION: ENABLED_WHERE_SUPPORTED
  LOG: ENABLED

RULE 999: DENY UNAPPROVED INTER-ZONE TRAFFIC
  ACTION: LOG_AND_ALERT`,
    protocols: ["OPC UA", "HTTPS / TLS", "Syslog"]
  },
  historian: {
    id: "historian", label: "Process Historian", purdueLevel: "Level 3", category: "Operations",
    shortDef: "A time-series system that stores process measurements and events for operations, analysis, and compliance.",
    fullExplanation: "Historians are optimized for industrial time-series data and may apply compression to efficiently retain changing values. Collection rates, retention, quality flags, and time synchronization should be designed around process and regulatory needs.",
    realWorldExample: "A pharmaceutical plant records bioreactor temperature and pH trends to support batch review and investigations.",
    codeTitle: "Example historian query (SQL-like)", codeSample: `SELECT TagName, Timestamp, Value, Quality
FROM ProcessHistory
WHERE TagName = 'REACTOR_04.PT_101.PV'
  AND Timestamp >= :start_time
  AND Quality = 'GOOD'
ORDER BY Timestamp DESC;`,
    protocols: ["OPC UA", "MQTT", "ODBC / SQL"]
  },
  eng_ws: {
    id: "eng_ws", label: "Engineering Workstation (EWS)", purdueLevel: "Level 3", category: "Operations",
    shortDef: "A workstation used by authorized control engineers to configure, diagnose, and maintain automation systems.",
    fullExplanation: "An EWS may contain engineering tools, project files, and approved vendor software. Because it can influence controller configuration, access, change control, backups, and removable-media handling deserve particular care.",
    realWorldExample: "An automation engineer reviews a conveyor interlock change in the approved engineering environment before a scheduled, authorized deployment.",
    codeTitle: "Illustrative IEC 61131-3 Structured Text", codeSample: `PROGRAM Conveyor_Interlock
VAR
    PhotoEye_Blocked : BOOL;
    JamTimer : TON;
    Conveyor_Fault : BOOL;
END_VAR

JamTimer(IN := PhotoEye_Blocked, PT := T#3S);
IF JamTimer.Q THEN
    Conveyor_Fault := TRUE;
END_IF;`,
    protocols: ["PROFINET", "EtherNet/IP", "OPC UA", "Modbus TCP"]
  },
  scada: {
    id: "scada", label: "SCADA Master Server", purdueLevel: "Level 2", category: "Operations",
    shortDef: "Supervisory Control and Data Acquisition system for monitoring and coordinating geographically distributed assets.",
    fullExplanation: "SCADA commonly collects telemetry from PLCs and RTUs, presents alarms and trends, and supports authorized supervisory actions. Design should account for operator workflow, communications loss, alarm quality, and safe operating procedures.",
    realWorldExample: "A water authority monitors remote pump stations and reservoirs from a central control room.",
    codeTitle: "Illustrative alarm evaluation", codeSample: `def evaluate_high_level(tag_path, value, limit):
    if value >= limit:
        return {
            "source": tag_path,
            "severity": "HIGH",
            "message": f"Level above configured limit: {value}",
            "ack_required": True,
        }
    return None`,
    protocols: ["OPC UA", "DNP3", "Modbus TCP", "MQTT"]
  },
  hmi: {
    id: "hmi", label: "HMI (Operator Panel)", purdueLevel: "Level 2", category: "Operations",
    shortDef: "An operator interface that presents machine or process state and approved control functions.",
    fullExplanation: "HMIs turn controller data into graphics, trends, alarms, and operator controls. Clear status, meaningful alarms, and intentional confirmation for consequential actions help operators understand system state.",
    realWorldExample: "A machine-side panel displays pump status, production rate, and process temperatures for the local operator.",
    codeTitle: "Illustrative HMI status expression", codeSample: `// Example only: map a status value to a clear visual state
IF Pump_Status = 0 THEN Gray   // Stopped
ELSE IF Pump_Status = 1 THEN Green // Running
ELSE Red                       // Fault / unknown`,
    protocols: ["EtherNet/IP", "PROFINET", "Modbus TCP", "OPC UA"]
  },
  dcs: {
    id: "dcs", label: "DCS (Distributed Control System)", purdueLevel: "Level 1 / 2", category: "Control",
    shortDef: "An integrated control platform often used to manage continuous and complex process operations.",
    fullExplanation: "A DCS typically coordinates controllers, operator stations, and engineering tools through an integrated environment. Many deployments manage numerous analog control loops with attention to availability, redundancy, and process-specific safeguards.",
    realWorldExample: "A refinery uses distributed control loops to manage interacting temperatures, pressures, and flows in a processing unit.",
    codeTitle: "Illustrative PID calculation", codeSample: `error = setpoint - process_value
integral = integral + error * dt
derivative = (error - previous_error) / dt
output = kp * error + ki * integral + kd * derivative
output = clamp(output, 0.0, 100.0)  # engineering limits
previous_error = error`,
    protocols: ["OPC UA", "PROFINET", "Modbus TCP", "Foundation Fieldbus"]
  },
  plc: {
    id: "plc", label: "PLC (Programmable Logic Controller)", purdueLevel: "Level 1", category: "Control",
    shortDef: "An industrial controller that executes configured logic and exchanges data with input and output devices.",
    fullExplanation: "A PLC scan commonly reads inputs, executes the user program, and updates outputs. Actual execution, safety functions, and timing are controller- and application-specific; changes require appropriate review and authorization.",
    realWorldExample: "A packaging-line controller coordinates conveyor permissives and machine sequencing under the facility's approved procedures.",
    codeTitle: "Illustrative ladder seal-in rung", codeSample: `| Start_PB       Stop_OK        Motor_Coil |
|----[ ]-----------[ ]--------------( )----|
|                  |                       |
|    Motor_Coil    |                       |
|----[ ]-----------+                       |

// Training illustration only; not a production design.`,
    protocols: ["PROFINET", "EtherNet/IP", "Modbus TCP", "Modbus RTU"]
  },
  rtu: {
    id: "rtu", label: "RTU (Remote Terminal Unit)", purdueLevel: "Level 1", category: "Control",
    shortDef: "A remote controller designed to gather field data and communicate with supervisory systems over wide areas.",
    fullExplanation: "RTUs are used in remote infrastructure and can support telemetry over radio, cellular, or other constrained links. Store-and-forward behavior, power constraints, communications reliability, and secure access vary by deployment.",
    realWorldExample: "A remote water or utility site reports pressure and equipment status to a central SCADA system over a managed radio link.",
    codeTitle: "Illustrative telemetry points", codeSample: `Outstation: REMOTE_SITE_102
  Analog input: Line_Pressure = 642.5 PSI  [GOOD]
  Analog input: Flow_Rate     = 118.2      [GOOD]
  Binary input: Enclosure_Door = CLOSED
  Binary input: High_Level_Sw = NORMAL

// Point names, units, and quality are site-defined.`,
    protocols: ["DNP3", "Modbus RTU", "MQTT"]
  },
  fieldbus: {
    id: "fieldbus", label: "Fieldbus / Industrial I/O Network", purdueLevel: "Level 0 / 1", category: "Field",
    shortDef: "An industrial network or I/O system connecting controllers with smart field devices.",
    fullExplanation: "Field networks can reduce point-to-point wiring and provide device diagnostics. Topology, update behavior, environmental conditions, and protocol compatibility must match the application and vendor guidance.",
    realWorldExample: "A controller communicates with distributed drives and instrument I/O over a managed industrial network.",
    codeTitle: "Illustrative Modbus RTU request fields", codeSample: `Request fields (conceptual):
  Device address: 0x05
  Function:       0x03 (read holding registers)
  Start address:  0x0000
  Register count: 0x0002
  Checksum:       CRC-16

// Confirm register maps and addressing with device documentation.`,
    protocols: ["Modbus RTU", "PROFINET", "EtherNet/IP", "IO-Link"]
  },
  vfd: {
    id: "vfd", label: "VFD (Variable Frequency Drive)", purdueLevel: "Level 0 / 1", category: "Field",
    shortDef: "A drive that controls an AC motor's speed and torque by adjusting electrical output.",
    fullExplanation: "VFDs can provide controlled starts and variable-speed operation for motors. Correct sizing, configuration, electrical protection, and process limits are essential and should follow engineering and manufacturer guidance.",
    realWorldExample: "A chilled-water pump drive adjusts speed as building demand changes, subject to the approved operating envelope.",
    codeTitle: "Illustrative speed reference scaling", codeSample: `// Pseudocode only — register mapping is drive-specific
speed_percent = clamp(operator_reference, 0.0, 100.0)
register_value = round(speed_percent * device_full_scale / 100.0)

// Verify command, feedback, limits, and fault state per vendor manual.`,
    protocols: ["Modbus RTU", "PROFINET", "EtherNet/IP"]
  },
  sensors: {
    id: "sensors", label: "Field Sensors & Transmitters", purdueLevel: "Level 0", category: "Field",
    shortDef: "Instruments that measure physical conditions such as temperature, pressure, flow, or level.",
    fullExplanation: "Sensors convert physical measurements into electrical or digital signals. Signal ranges, quality diagnostics, calibration, and fault handling should be understood before values are used for process decisions.",
    realWorldExample: "A tank-level transmitter reports a measured level to a controller, with signal quality monitored for faults.",
    codeTitle: "Illustrative analog scaling", codeSample: `// Example scaling; validate raw range and fault handling
function scale(raw, rawMin, rawMax, engMin, engMax) {
  if (raw < rawMin || raw > rawMax) return { valid: false };
  const value = engMin + (raw - rawMin) * (engMax - engMin) / (rawMax - rawMin);
  return { valid: true, value };
}`,
    protocols: ["4–20 mA / HART", "Modbus RTU", "IO-Link"]
  },
  actuators: {
    id: "actuators", label: "Control Valves & Actuators", purdueLevel: "Level 0", category: "Field",
    shortDef: "Devices that convert control signals into physical movement or changes to a process.",
    fullExplanation: "Actuators include pneumatic valves, motorized valves, and other final control elements. Their fail position, feedback, travel limits, and response must be considered in the process safety and control design.",
    realWorldExample: "A control valve adjusts flow to a heat exchanger while reporting position feedback to the control system.",
    codeTitle: "Illustrative command and feedback check", codeSample: `valve_command_pct = 65.0

if feedback_valid and abs(valve_command_pct - valve_feedback_pct) > tolerance_pct:
    raise_operator_alarm("Valve position deviation")

// Thresholds and response are process- and site-specific.`,
    protocols: ["4–20 mA / HART", "PROFINET", "Modbus RTU"]
  },
  motors: {
    id: "motors", label: "3-Phase Industrial Motors", purdueLevel: "Level 0", category: "Field",
    shortDef: "Electric motors that drive industrial equipment such as pumps, fans, conveyors, and compressors.",
    fullExplanation: "Motors convert electrical energy into mechanical motion and may be controlled by contactors or variable-frequency drives. Protection, isolation, and safe maintenance procedures are essential.",
    realWorldExample: "A three-phase motor drives a facility pump, with operating status and electrical protection monitored by the control system.",
    codeTitle: "Synchronous speed relationship", codeSample: `// Approximate synchronous speed in revolutions per minute
const frequencyHz = 50;
const poleCount = 4;
const synchronousRpm = (120 * frequencyHz) / poleCount; // 1500 RPM
// Actual induction motor speed is lower under load due to slip.`,
    protocols: ["3-phase power", "Hardwired I/O"]
  }
};

const nodePositions: Record<string, { x: number; y: number }> = {
  ics: { x: 70, y: 30 }, firewall: { x: 420, y: 30 },
  historian: { x: 70, y: 190 }, eng_ws: { x: 420, y: 190 },
  scada: { x: 70, y: 350 }, hmi: { x: 420, y: 350 },
  rtu: { x: 0, y: 510 }, plc: { x: 280, y: 510 }, dcs: { x: 560, y: 510 },
  fieldbus: { x: 70, y: 670 }, vfd: { x: 420, y: 670 },
  sensors: { x: 0, y: 830 }, actuators: { x: 280, y: 830 }, motors: { x: 560, y: 830 }
};
export const initialNodes: Node<OTNodeDetails>[] = Object.values(otNodeDetailsMap).map((details) => ({
  id: details.id, type: "otNode", position: nodePositions[details.id], data: details
}));

export const edgeDetailsMap: Record<string, OTEdgeDetails> = {
  "e-ics-firewall": { id: "e-ics-firewall", source: "ICS Overview Zone", target: "Industrial Firewall / DMZ", protocol: "OPC UA / HTTPS", summary: "Approved enterprise telemetry passes through a controlled boundary.", mechanism: "A mediated exchange can provide selected business data through DMZ services. Avoid direct routes from enterprise systems to control networks; validate the real flow against the site's architecture." },
  "e-firewall-historian": { id: "e-firewall-historian", source: "Industrial Firewall / DMZ", target: "Process Historian", protocol: "OPC UA", summary: "Selected historian data is exchanged with a DMZ service.", mechanism: "A replication or broker pattern can share approved data with a DMZ mirror. The exact direction, session behavior, and ports are implementation-specific and should be explicitly documented." },
  "e-historian-scada": { id: "e-historian-scada", source: "Process Historian", target: "SCADA Master Server", protocol: "OPC UA / MQTT", summary: "Process telemetry and events are made available for historical storage.", mechanism: "Systems may publish updates or use subscriptions to provide values and events. Tag quality, timestamps, retention, and loss-of-communications behavior matter." },
  "e-eng-plc": { id: "e-eng-plc", source: "Engineering Workstation", target: "PLC", protocol: "PROFINET / EtherNet/IP", summary: "Authorized engineering and diagnostic communication.", mechanism: "Engineering tools communicate with controllers for approved maintenance. Changes should use site change control, validated backups, and an authorized maintenance window." },
  "e-scada-rtu": { id: "e-scada-rtu", source: "SCADA Master Server", target: "RTU", protocol: "DNP3", summary: "Supervisory telemetry exchange with a remote field site.", mechanism: "A master and outstation exchange configured measurements, status, and events over a managed wide-area link. Authentication and link protections depend on the deployment." },
  "e-scada-plc": { id: "e-scada-plc", source: "SCADA Master Server", target: "PLC", protocol: "Modbus TCP", summary: "Supervisory reads and approved setpoint exchange.", mechanism: "A client and server exchange register or coil data according to a documented map. Classic Modbus TCP does not itself provide user authentication; use appropriate zone controls and approved secure architecture." },
  "e-hmi-plc": { id: "e-hmi-plc", source: "HMI Panel", target: "PLC", protocol: "EtherNet/IP", summary: "Local display updates and operator interactions.", mechanism: "The HMI exchanges controller data to show state and accept operator actions. Access, command authorization, and update rates should be suitable for the application." },
  "e-hmi-dcs": { id: "e-hmi-dcs", source: "HMI Panel", target: "DCS", protocol: "OPC UA", summary: "Operator interface exchange with distributed control.", mechanism: "Operator stations may read process values and issue approved commands through the DCS environment. Redundancy, permissions, and control ownership are deployment-specific." },
  "e-plc-fieldbus": { id: "e-plc-fieldbus", source: "PLC", target: "Fieldbus Network", protocol: "Modbus RTU / PROFINET", summary: "Controller communication with distributed I/O and field devices.", mechanism: "Cyclic or polled exchanges carry configured process data. Timing, wiring, topology, and device addressing should follow the relevant protocol and vendor documentation." },
  "e-dcs-vfd": { id: "e-dcs-vfd", source: "DCS", target: "VFD", protocol: "PROFINET", summary: "Drive control references and diagnostic status exchange.", mechanism: "A drive can receive an approved speed reference and return status or diagnostic data. Confirm command scaling, permissives, limits, and fault response in the commissioned design." },
  "e-fieldbus-sensors": { id: "e-fieldbus-sensors", source: "Fieldbus Network", target: "Field Sensors", protocol: "Modbus RTU", summary: "Digital exchange with compatible smart instruments.", mechanism: "A controller reads configured points from instrument devices. Register maps, scaling, quality, and device addressing are vendor-specific." },
  "e-fieldbus-actuators": { id: "e-fieldbus-actuators", source: "Fieldbus Network", target: "Control Valves & Actuators", protocol: "PROFINET / HART", summary: "Position commands and device diagnostics exchange.", mechanism: "Compatible positioners can receive a requested position and provide status or feedback. Validate interlocks, fail behavior, and operating limits in the approved control design." },
  "e-vfd-motors": { id: "e-vfd-motors", source: "VFD", target: "3-Phase Motors", protocol: "Variable-frequency power", summary: "The drive supplies controlled electrical power to the motor.", mechanism: "The VFD varies output to control motor operation within equipment limits. Electrical installation, protection, and commissioning require qualified personnel." }
};

const commonEdge = { type: "smoothstep" as const, animated: true, style: { stroke: "#58a6ff", strokeWidth: 2 }, labelStyle: { fill: "#e6edf3", fontWeight: 600, fontSize: 10, fontFamily: "monospace" }, labelBgStyle: { fill: "#161b22", stroke: "#30363d", strokeWidth: 1 }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4 };
const edgeSpecs: Array<[string, string, string, string]> = [
  ["e-ics-firewall", "ics", "firewall", "OPC UA / TLS"], ["e-firewall-historian", "firewall", "historian", "OPC UA"],
  ["e-historian-scada", "historian", "scada", "OPC UA / MQTT"], ["e-eng-plc", "eng_ws", "plc", "PROFINET / EtherNet/IP"],
  ["e-scada-rtu", "scada", "rtu", "DNP3"], ["e-scada-plc", "scada", "plc", "Modbus TCP"],
  ["e-hmi-plc", "hmi", "plc", "EtherNet/IP"], ["e-hmi-dcs", "hmi", "dcs", "OPC UA"],
  ["e-plc-fieldbus", "plc", "fieldbus", "Modbus RTU / PROFINET"], ["e-dcs-vfd", "dcs", "vfd", "PROFINET"],
  ["e-fieldbus-sensors", "fieldbus", "sensors", "Modbus RTU"], ["e-fieldbus-actuators", "fieldbus", "actuators", "PROFINET"],
  ["e-vfd-motors", "vfd", "motors", "3-phase power"]
];
export const initialEdges: Edge[] = edgeSpecs.map(([id, source, target, label]) => ({ id, source, target, label, ...commonEdge }));

export const levels = [
  { level: 4, name: "Enterprise / DMZ", color: "#8b7ee8" },
  { level: 3, name: "Site operations", color: "#42a5a0" },
  { level: 2, name: "Supervisory", color: "#d79a45" },
  { level: 1, name: "Control", color: "#d77461" },
  { level: 0, name: "Process", color: "#6aa776" }
];
// Backwards-compatible view model used by the existing page and diagram.
export type ArchitectureNode = OTNodeDetails & { level: number; subtitle: string; description: string; examples: string[]; color: string; x: number; y: number };
export type ArchitectureEdge = { id: string; source: string; target: string; label: string; description: string; animated?: boolean };
const categoryColors: Record<OTCategory, string> = { "Enterprise/IT": "#8797ad", DMZ: "#8b7ee8", Operations: "#42a5a0", Control: "#d77461", Field: "#6aa776" };
export const architectureNodes: ArchitectureNode[] = initialNodes.map((node) => {
  const detail = node.data;
  const match = detail.purdueLevel.match(/\d+/);
  return { ...detail, level: match ? Number(match[0]) : 0, subtitle: detail.purdueLevel, description: detail.fullExplanation, examples: detail.protocols, color: categoryColors[detail.category], ...node.position };
});
export const architectureEdges: ArchitectureEdge[] = edgeSpecs.map(([id, source, target, label]) => ({ id, source, target, label, description: edgeDetailsMap[id].summary, animated: true }));
