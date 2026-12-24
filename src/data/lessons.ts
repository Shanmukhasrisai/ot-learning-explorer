export type Step = { task: string; cmd: string; learn: string };
export type Lesson = { level: string; basics: string; steps: Step[] };

const recon = (learn: string): Step[] => [
  { task: "See what you can do", cmd: "help", learn: "Start every engagement by knowing your tools and written scope." },
  { task: "Discover points", cmd: "scan", learn },
  { task: "Understand each point", cmd: "inspect", learn: "Know what a value does physically before touching it. On live plants testers usually stay passive." },
  { task: "Study the traffic", cmd: "pcap", learn: "Look for who talks to whom, which commands change things, and whether anything proves identity." },
];
const finish: Step[] = [
  { task: "Map the technique", cmd: "mitre", learn: "MITRE ATT&CK for ICS gives defenders and testers a shared language for reports." },
  { task: "Defend the process", cmd: "firewall enable-dmz", learn: "IEC 62443 groups assets into zones and controls the conduits between them. This one command is a simplification of that work." },
];

export const lessons: Record<string, Lesson> = {
  "water-plant": { level: "1 · Beginner", basics: "A PLC reads sensors and drives valves. A SCADA/HMI screen lets operators watch and command it. Modbus TCP (port 502) carries those commands and has no password in its classic form.",
    steps: [...recon("Modbus holding registers are numbered values a client can read, and often write."),
      { task: "Read the alarm limit", cmd: "read 40004", learn: "Reading is low impact compared with writing, but still needs permission." },
      { task: "Open the intake", cmd: "write 40001 OPEN", learn: "Cyber actions have physical effects: watch the tank." },
      { task: "Close the drain", cmd: "write 40002 CLOSED", learn: "The alarm fires, so operators can still react." },
      { task: "Blind the alarm", cmd: "write 40004 120", learn: "Attackers may change alarm limits so operators see nothing wrong. Submit the flag now." }, ...finish] },
  "power-substation": { level: "2 · Beginner+", basics: "A substation switches power with breakers. An RTU or outstation reports to a control centre using DNP3 (port 20000). Secure Authentication is an add-on that must be enabled.",
    steps: [...recon("DNP3 outstations expose status points and control points."),
      { task: "Check the feeder", cmd: "read BKR_01", learn: "A closed breaker passes power; an open one interrupts it." },
      { task: "Trip the feeder", cmd: "write BKR_01 OPEN", learn: "One unauthenticated control request can cut supply. Submit the flag now." }, ...finish] },
  "smart-factory": { level: "3 · Intermediate", basics: "A VFD sets motor speed. PROFINET and EtherNet/IP link it to the PLC. An E-STOP is a safety function and should not depend on the control network.",
    steps: [...recon("Parameters such as frequency setpoints are prime targets."),
      { task: "Read the speed setpoint", cmd: "read FREQ_01", learn: "Record the original value so it can be restored." },
      { task: "Overspeed the motor", cmd: "write FREQ_01 75", learn: "Watch temperature and vibration rise. Limits belong in the device too. Submit the flag now." }, ...finish] },
  "ai-copilot": { level: "5 · Advanced", basics: "Plants are starting to use AI to spot anomalies and suggest setpoints. An AI that reads free text can be tricked by instructions hidden in it. This lab is a rule-based simulation, not a real AI model.",
    steps: [...recon("List every input the AI trusts and every action it can take."),
      { task: "Blind the detector", cmd: "write ANOMALY_LIMIT 100", learn: "A monitor whose limits anyone can change is not a safeguard." },
      { task: "Remove the human", cmd: "write AI_MODE AUTONOMOUS", learn: "Autonomy turns a wrong suggestion into a physical action." },
      { task: "Poison the note feed", cmd: "write MAINT_NOTE INJECTED", learn: "Indirect prompt injection: the attacker never talks to the AI directly. Submit the flag now." }, ...finish] },
  "pipeline-station": { level: "4 · Intermediate", basics: "A DCS runs continuous processes. OPC UA moves data between systems and can sign and encrypt it. The Level 3.5 DMZ separates business IT from plant control.",
    steps: [...recon("OPC UA exposes named nodes; anonymous access reveals the process."),
      { task: "Check the safety valve", cmd: "read RELIEF_01", learn: "A relief valve is a protection layer against overpressure." },
      { task: "Raise the pressure", cmd: "write PRESS_SP 1200", learn: "The relief valve lifts and caps pressure: the safety layer works." },
      { task: "Defeat the protection", cmd: "write RELIEF_01 BLOCKED", learn: "Losing a safety layer is far worse than a bad setpoint. Real relief and safety systems should be independent. Submit the flag now." }, ...finish] },
};
