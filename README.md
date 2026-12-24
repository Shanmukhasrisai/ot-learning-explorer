# OT Atlas — OT Learning Explorer

## Run it in 3 commands

Needs Git and Node.js 20 or newer.

```bash
git clone https://github.com/Shanmukhasrisai/ot-learning-explorer.git
cd ot-learning-explorer
npm ci && npm run lab
```

Open http://localhost:3000/labs. Five labs: Water (Modbus TCP), Power (DNP3), Factory (PROFINET / EtherNet/IP), Pipeline (OPC UA) and AI copilot prompt injection. Capture the flag, run `firewall enable-dmz`, then read the debrief. Everything is simulated.

An interactive learning guide to operational technology (OT), Purdue-inspired architecture, industrial protocols, PLC ladder logic, and OT fundamentals. Built with Next.js, TypeScript, React Flow, and a dark, responsive interface.

> **Educational use only.** The examples and simulator are illustrative. They are not engineering instructions, production control designs, or a substitute for site procedures, qualified review, or vendor documentation.

## Features

### Interactive architecture explorer (`/`)
- Explore a Purdue-inspired view of enterprise/IT, DMZ, site operations, supervisory, control, and field systems.
- Select architecture nodes to read definitions, explanations, examples, protocol references, and illustrative code.
- Select connections to inspect their purpose and communication context.
- Pan, zoom, and use the overview map to navigate the diagram.

### Industrial protocol reference (`/protocols`)
- Browse guides to Modbus, PROFINET, OPC UA, DNP3, MQTT, and EtherNet/IP.
- Filter by category or search by protocol and use case.
- Review common uses, strengths, design considerations, and transport information.

### PLC ladder lab (`/ladder`)
- Explore a simulated motor seal-in circuit and a TON on-delay timer.
- Toggle simulated inputs, adjust the timer preset, and observe the rendered logic state.
- Advance the timer state manually to see the done output.
- The simulator does not connect to real equipment.

### OT knowledge check (`/quiz`)
- Answer 10 multiple-choice questions about architecture, security, protocols, field instrumentation, and control fundamentals.
- Submit completed answers to see your score, correct choices, and explanations.
- Retake the assessment at any time.

## Technology

- **Framework:** Next.js 14 App Router and React 18
- **Language:** TypeScript
- **Diagram:** `@xyflow/react` (React Flow)
- **Icons:** Lucide React
- **Styling:** CSS, with Tailwind CSS and PostCSS configured

## Getting started

### Requirements

- Node.js 18.17 or later
- npm

### Run locally

```bash
git clone https://github.com/Shanmukhasrisai/ot-learning-explorer.git
cd ot-learning-explorer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To create a production build and run it locally:

```bash
npm run build
npm start
```

## Project structure

```text
ot-learning-explorer/
├── src/
│   ├── app/
│   │   ├── globals.css              # Global styling and responsive layouts
│   │   ├── layout.tsx               # Root layout, metadata, and navigation
│   │   ├── page.tsx                 # Architecture landing page
│   │   ├── protocols/page.tsx       # Industrial protocol reference
│   │   ├── ladder/page.tsx          # Interactive ladder logic lab
│   │   └── quiz/page.tsx            # OT knowledge assessment
│   ├── components/
│   │   ├── Navbar.tsx               # Responsive site navigation
│   │   ├── ArchitectureDiagram.tsx  # React Flow diagram and detail inspector
│   │   └── ArchitectureInspector.css # Diagram-specific inspector styles
│   └── data/
│       ├── otArchitectureData.ts    # Architecture nodes, edges, explanations, and examples
│       ├── protocolsData.ts         # Industrial protocol reference data
│       └── quizData.ts              # Assessment questions and explanations
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## Safety note

Operational technology environments have process-specific safety, availability, and security requirements. Treat the material here as a learning aid only. Follow your organization’s approved procedures and consult qualified personnel before making changes to real systems.

## Cyber range sessions

All labs are **educational mock simulations**. No real protocol traffic is sent.

- `POST /api/labs/<id>` with `action`: `start`, `write`, `firewall`, `submit`. The server holds register state and a random flag per session for 2 hours.
- Runs on localhost only. Sessions are kept in memory and reset when the server restarts.
- Limits: no user accounts, so browser scores are editable and a new session can be scored again. Lab objectives are visible in client code.

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
