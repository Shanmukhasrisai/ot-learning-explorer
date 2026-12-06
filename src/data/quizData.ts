export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const otQuizQuestions: QuizQuestion[] = [
  { id: 1, question: "In the Purdue Enterprise Reference Architecture, which level contains physical sensors, actuators, and motors?", options: ["Level 0 (Field Process)", "Level 2 (Supervisory)", "Level 3.5 (IDMZ)", "Level 4 (Enterprise IT)"], correctIndex: 0, explanation: "Level 0 represents the physical process, where sensors measure conditions and actuators or motors perform physical actions." },
  { id: 2, question: "How do security priorities in Operational Technology (OT) differ from traditional IT?", options: ["OT prioritizes Confidentiality above all else", "OT prioritizes Availability and Safety first, followed by Integrity and Confidentiality", "OT systems do not require network segmentation", "OT controllers reboot daily to install patches"], correctIndex: 1, explanation: "Unexpected downtime can disrupt processes or affect safety, so availability and safety are critical OT considerations. Priorities depend on the specific process and risk." },
  { id: 3, question: "What is the primary role of an Industrial DMZ (Level 3.5)?", options: ["To supply 24V DC power to field sensors", "To convert 3-phase AC power into variable frequencies", "To mediate approved communication between corporate IT and plant control systems", "To compile PLC ladder logic"], correctIndex: 2, explanation: "An industrial DMZ provides a controlled buffer for approved data flows and services rather than a direct connection between enterprise and control networks." },
  { id: 4, question: "Why do analog industrial sensors commonly use a 4–20 mA current loop instead of 0–20 mA?", options: ["4 mA provides higher voltage", "A live zero helps distinguish a broken wire or failed transmitter from a valid zero-scale reading", "Current loops cannot travel more than 1 meter", "4 mA is required by Modbus TCP"], correctIndex: 1, explanation: "The 4 mA live-zero convention allows a receiver to distinguish a valid low reading from some signal faults, such as a loop current near zero." },
  { id: 5, question: "Which industrial protocol is widely used in electric utilities and supports time-stamped event reporting?", options: ["DNP3", "HTML5", "SMTP", "PROFINET IRT"], correctIndex: 0, explanation: "DNP3 is widely used in utility telemetry and supervisory systems, including deployments that need event reporting over constrained links." },
  { id: 6, question: "What does a Variable Frequency Drive (VFD) do?", options: ["Logs millions of tags per second into a database", "Controls AC motor speed and torque by varying its electrical supply", "Translates Modbus TCP into DNP3", "Acts as an operator touchscreen"], correctIndex: 1, explanation: "A VFD controls motor operation by varying the frequency and voltage supplied to an AC motor, within the drive and process limits." },
  { id: 7, question: "What is a common order for a PLC scan cycle?", options: ["Update outputs → execute logic → read inputs", "Execute logic → update outputs → read inputs", "Read inputs → execute control program → update outputs", "Compile code → reboot → poll SCADA"], correctIndex: 2, explanation: "A common scan model reads input states, executes the configured program, and then updates outputs. Actual execution details vary by controller and configuration." },
  { id: 8, question: "Which component is designed to store high-frequency time-series process data?", options: ["Process Historian", "Actuator", "Fieldbus terminator", "Contactor relay"], correctIndex: 0, explanation: "A process historian stores time-series telemetry and events for trending, analysis, and other operational needs." },
  { id: 9, question: "Which is a common capability of OPC UA compared with classic Modbus TCP?", options: ["OPC UA only runs over RS-232 serial cables", "OPC UA can provide security mechanisms and rich structured information models", "OPC UA requires zero network configuration", "OPC UA is strictly limited to binary coils"], correctIndex: 1, explanation: "OPC UA supports security features and structured information modeling. Secure operation still depends on correct configuration and deployment." },
  { id: 10, question: "In PLC ladder logic, what does a TON (Timer On-Delay) instruction generally do?", options: ["Turns the output off immediately when input goes true", "Delays its done state until the input remains true for a preset duration", "Counts the number of times a motor starts", "Resets all analog inputs to zero"], correctIndex: 1, explanation: "A TON typically accumulates elapsed time while enabled and sets its done state once the preset is reached. Exact behavior depends on the controller implementation." },
];

// Compatibility with the original single-question quiz page API.
export const quizQuestions = otQuizQuestions.map((question, index) => ({
  topic: ["Architecture", "Security", "Security", "Field instrumentation", "Protocols", "Control", "Control", "Operations", "Protocols", "Control"][index],
  question: question.question,
  options: question.options,
  answer: question.correctIndex,
  explanation: question.explanation,
}));
