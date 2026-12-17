export type LabSector = {
  id: string;
  name: string;
  protocol: string;
  description: string;
  status: 'ONLINE' | 'UNDER ATTACK' | 'SECURED';
  flag: string;
  redTeamHint: string;
  blueTeamFix: string;
  initialRegisters: Record<string, string>;
  solvedRegister: string;
  targetValue: string;
};

export const labsData: LabSector[] = [
  {
    id: 'water-plant',
    name: 'City Water Treatment',
    protocol: 'Modbus TCP',
    description: 'Inspect PLC registers to find the chemical dosing threshold.',
    status: 'UNDER ATTACK',
    flag: 'OT{h2o_flow_secured}',
    redTeamHint: 'Scan for Holding Registers 40001-40010.',
    blueTeamFix: 'Verify checksums and enable Modbus authentication.',
    initialRegisters: { '40001': '12.5', '40002': '0.0', '40005': '100' },
    solvedRegister: '40002',
    targetValue: '1.0',
  },
  {
    id: 'power-substation',
    name: 'Grid Substation Alpha',
    protocol: 'DNP3',
    description: 'Analyze outstation reports to identify unauthorized breaker trips.',
    status: 'UNDER ATTACK',
    flag: 'OT{voltage_stable}',
    redTeamHint: 'Check binary input points for unexpected state changes.',
    blueTeamFix: 'Implement DNP3 Secure Authentication (SAv5).',
    initialRegisters: { 'BIP_01': 'OPEN', 'BIP_02': 'CLOSED' },
    solvedRegister: 'BIP_01',
    targetValue: 'CLOSED',
  },
  {
    id: 'smart-factory',
    name: 'Automated Assembly',
    protocol: 'Profinet / VFD',
    description: 'Debug VFD frequency settings causing conveyor misalignment.',
    status: 'ONLINE',
    flag: 'OT{factory_sync_ok}',
    redTeamHint: 'Modify the frequency drive register to 60Hz.',
    blueTeamFix: 'Segment the cell network using a managed switch.',
    initialRegisters: { 'FREQ_01': '45.0', 'SPEED_02': '1200' },
    solvedRegister: 'FREQ_01',
    targetValue: '60.0',
  },
  {
    id: 'pipeline-station',
    name: 'Oil Pipeline Valve',
    protocol: 'DCS / DMZ',
    description: 'Secure the DMZ jump host and verify valve pressure.',
    status: 'ONLINE',
    flag: 'OT{pipeline_sealed}',
    redTeamHint: 'Bypass the jump host via SSH tunneling.',
    blueTeamFix: 'Strict firewall rules between Level 3 and Level 2.',
    initialRegisters: { 'PRESS_01': '450psi', 'VALVE_01': 'OPEN' },
    solvedRegister: 'VALVE_01',
    targetValue: 'CLOSED',
  },
];
