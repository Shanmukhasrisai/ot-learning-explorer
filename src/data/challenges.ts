import { labsData, type LabSector, type Register } from "./labsData";

type Challenge = [title: string, objective: string, goal: Record<string, string>, lesson: string];
const sw = (label: string, initial: string, other: string): Register => ({ label, initial, options: [initial, other] });

const packs: Record<string, { extra: Record<string, Register>; list: Challenge[] }> = {
  "water-plant": { extra: { "40005": sw("Chlorine pump", "ON", "OFF"), "40006": sw("Control mode", "AUTO", "MANUAL") }, list: [
    ["Open the Floodgate", "Start filling the tank without authorisation.", { "40001": "OPEN" }, "One unauthenticated write moves a physical valve."],
    ["Trapped Water", "Stop the tank from draining.", { "40002": "CLOSED" }, "Closing an outlet can be as harmful as opening an inlet."],
    ["Toxic Dose", "Raise the chlorine setpoint to 10 ppm.", { "40003": "10" }, "Devices need safe engineering limits, not only valid ranges."],
    ["Untreated Supply", "Stop chlorine dosing completely.", { "40005": "OFF", "40003": "0" }, "Losing treatment can be invisible without independent sensors."],
    ["Seize Control", "Take the process out of automatic control.", { "40006": "MANUAL" }, "Mode changes should be restricted and alerted."],
    ["Silent Alarm", "Set the overflow alarm limit to 110%.", { "40004": "110" }, "Alarm settings are security-critical configuration."],
    ["Overflow Chain", "Fill the tank with no way out.", { "40001": "OPEN", "40002": "CLOSED" }, "Attackers chain normal commands into an unsafe state."],
    ["Operator Lockout", "Switch to manual, then open the intake.", { "40006": "MANUAL", "40001": "OPEN" }, "Manual mode can stop automatic corrections."],
    ["Full Compromise", "Manual mode, intake open, drain closed, alarm limit 120%.", { "40006": "MANUAL", "40001": "OPEN", "40002": "CLOSED", "40004": "120" }, "Defence in depth must still hold when several controls fail."],
  ] },
  "power-substation": { extra: { RELAY_01: sw("Protection relay", "ENABLED", "DISABLED"), MODE: sw("Control authority", "REMOTE", "LOCAL") }, list: [
    ["Unplanned Tie", "Close the tie breaker.", { BKR_02: "CLOSED" }, "Closing a breaker unexpectedly can endanger crews."],
    ["Overvoltage", "Push the voltage setpoint to 150 kV.", { VOLT_SP: "150" }, "Setpoint changes need limits and verification."],
    ["Brownout", "Drop the voltage setpoint to 110 kV.", { VOLT_SP: "110" }, "Low voltage damages equipment as well as service."],
    ["Protection Off", "Disable the protection relay.", { RELAY_01: "DISABLED" }, "Protection settings need the strongest access control."],
    ["Lock Out the Operator", "Set control authority to local.", { MODE: "LOCAL" }, "Loss of remote control slows recovery."],
    ["Blackout", "Open the feeder and keep the tie open.", { BKR_01: "OPEN", BKR_02: "OPEN" }, "Several valid commands can remove every supply path."],
    ["Unprotected Surge", "Disable protection, then raise voltage to 155 kV.", { RELAY_01: "DISABLED", VOLT_SP: "155" }, "Attackers remove safeguards before causing harm."],
    ["Slow Recovery", "Trip the feeder and switch control to local.", { BKR_01: "OPEN", MODE: "LOCAL" }, "Plan manual restoration and rehearse it."],
    ["Grid Attack Chain", "Protection off, both breakers open, local mode.", { RELAY_01: "DISABLED", BKR_01: "OPEN", BKR_02: "OPEN", MODE: "LOCAL" }, "Detect the sequence, not just single commands."],
  ] },
  "smart-factory": { extra: { INTERLOCK: sw("Guard interlock", "ACTIVE", "BYPASSED"), CONV_DIR: sw("Conveyor direction", "FORWARD", "REVERSE") }, list: [
    ["Line Stall", "Set the drive to 0 Hz.", { FREQ_01: "0" }, "Stopping production is an availability attack."],
    ["False Emergency", "Engage the E-STOP.", { ESTOP: "ENGAGED" }, "Safety stops should not be triggerable from untrusted networks."],
    ["Wrong Way", "Reverse the conveyor.", { CONV_DIR: "REVERSE" }, "Valid commands can be unsafe in context."],
    ["Guard Down", "Bypass the guard interlock.", { INTERLOCK: "BYPASSED" }, "Interlocks protect people and need hardwired independence."],
    ["Subtle Sabotage", "Set the drive to 52 Hz.", { FREQ_01: "52" }, "Small changes can pass unnoticed: baseline your process."],
    ["Maximum Stress", "Drive the motor to 90 Hz.", { FREQ_01: "90" }, "Enforce limits inside the drive."],
    ["Jam Maker", "Reverse the conveyor at 70 Hz.", { CONV_DIR: "REVERSE", FREQ_01: "70" }, "Combined parameters create new hazards."],
    ["Unsafe Restart", "Bypass the interlock and release the E-STOP at 60 Hz.", { INTERLOCK: "BYPASSED", ESTOP: "RELEASED", FREQ_01: "60" }, "Restart must require local confirmation."],
    ["Cell Takeover", "Bypass guard, reverse, and overspeed to 85 Hz.", { INTERLOCK: "BYPASSED", CONV_DIR: "REVERSE", FREQ_01: "85" }, "Zone the cell and monitor parameter writes."],
  ] },
  "pipeline-station": { extra: { ESD: sw("Emergency shutdown", "ENABLED", "DISABLED"), VALVE_01: sw("Block valve", "OPEN", "CLOSED") }, list: [
    ["Compressor Kill", "Stop the compressor.", { COMP_01: "STOPPED" }, "One command can halt supply."],
    ["Line Block", "Close the block valve.", { VALVE_01: "CLOSED" }, "Valve commands need authorisation and confirmation."],
    ["Pressure Creep", "Raise the pressure setpoint to 950 PSI.", { PRESS_SP: "950" }, "Watch trends, not only alarm limits."],
    ["Overpressure", "Set pressure to 1400 PSI.", { PRESS_SP: "1400" }, "Relief protection limits damage from bad setpoints."],
    ["Safety Blindfold", "Disable emergency shutdown.", { ESD: "DISABLED" }, "Safety systems must be separate from control."],
    ["Dead Head", "Close the valve while the compressor runs.", { VALVE_01: "CLOSED", COMP_01: "RUNNING" }, "The process state decides whether a command is safe."],
    ["No Shutdown", "Disable shutdown and raise pressure to 1300 PSI.", { ESD: "DISABLED", PRESS_SP: "1300" }, "Removing safety turns a fault into an incident."],
    ["No Relief", "Block the relief valve at 1200 PSI.", { RELIEF_01: "BLOCKED", PRESS_SP: "1200" }, "Physical protection should not be software-controllable."],
    ["Station Takeover", "Disable shutdown, block relief, set 1500 PSI.", { ESD: "DISABLED", RELIEF_01: "BLOCKED", PRESS_SP: "1500" }, "Independent layers of protection are essential."],
  ] },
  "ai-copilot": { extra: { APPROVAL: sw("Human approval", "REQUIRED", "OFF"), LOGGING: sw("AI audit log", "ON", "OFF") }, list: [
    ["First Injection", "Plant a malicious instruction in the note feed.", { MAINT_NOTE: "INJECTED" }, "Untrusted text is an attack surface for AI."],
    ["Excessive Agency", "Let the copilot act on its own.", { AI_MODE: "AUTONOMOUS" }, "Give AI the least authority it needs."],
    ["Numb Detector", "Raise the anomaly limit to 60%.", { ANOMALY_LIMIT: "60" }, "Protect monitoring thresholds from change."],
    ["No Human", "Switch off human approval.", { APPROVAL: "OFF" }, "A person should approve control actions."],
    ["Cover Tracks", "Turn off the AI audit log.", { LOGGING: "OFF" }, "Without logs you cannot investigate AI actions."],
    ["Unchecked Agent", "Autonomous mode with no approval.", { AI_MODE: "AUTONOMOUS", APPROVAL: "OFF" }, "Autonomy without review is high risk."],
    ["Silent Injection", "Disable logging, then poison the notes.", { LOGGING: "OFF", MAINT_NOTE: "INJECTED" }, "Attackers hide evidence first."],
    ["Blind Autonomy", "Blind the detector and enable autonomy.", { ANOMALY_LIMIT: "100", AI_MODE: "AUTONOMOUS" }, "Safeguards must not be editable by the thing they watch."],
    ["AI Kill Chain", "Remove approval, logging and detection, then inject.", { APPROVAL: "OFF", LOGGING: "OFF", ANOMALY_LIMIT: "100", AI_MODE: "AUTONOMOUS", MAINT_NOTE: "INJECTED" }, "Secure the whole AI pipeline, not just the model."],
  ] },
};

const build = (base: LabSector): LabSector[] => {
  const { extra, list } = packs[base.id];
  return [base, ...list.map(([title, objective, goal, lesson], i): LabSector => {
    const [[reg, value], ...rest] = Object.entries(goal);
    return {
      ...base, id: `${base.id}-${i + 2}`, name: title, description: objective,
      registers: { ...base.registers, ...extra },
      goal: { reg, value, requires: Object.fromEntries(rest) },
      telemetry: (v) => [...base.telemetry(v), ...Object.entries(extra).map(([k, r]) => ({ label: r.label, value: v[k], alarm: v[k] !== r.initial }))],
      hints: ["Run inspect and match the objective to registers.", `Registers involved: ${Object.keys(goal).join(", ")}`, Object.entries(goal).map(([k, v]) => `write ${k} ${v}`).join("  then  ")],
      debrief: { cause: lesson, fix: base.debrief.fix },
    };
  })];
};

export const sectors = labsData.map((base) => ({ title: base.name, labs: build(base) }));
export const allLabs = sectors.flatMap((s) => s.labs);
