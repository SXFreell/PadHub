import { protocolVersion } from "@padhub/protocol";

export type DiscoveredAgent = {
  id: string;
  name: string;
  platform: "windows";
  servicePort: number;
  protocolVersion: string;
};

export type PairingChallenge = {
  sessionId: string;
  code: string;
  agentId: string;
};

export type PairingTicket = {
  agentId: string;
  deviceToken: string;
};

const mockAgents: DiscoveredAgent[] = [
  {
    id: "desktop-1",
    name: "PadHub Windows",
    platform: "windows",
    servicePort: 9487,
    protocolVersion
  }
];

const pairingSessions = new Map<
  string,
  {
    agentId: string;
    code: string;
    deviceName: string;
  }
>();
let pairingSequence = 0;

export async function discoverAgents(): Promise<DiscoveredAgent[]> {
  await Promise.resolve();
  return mockAgents;
}

export async function startPairing(agentId: string, deviceName: string): Promise<PairingChallenge> {
  await Promise.resolve();

  const agent = mockAgents.find((item) => item.id === agentId);
  if (!agent) {
    throw new Error("未发现目标电脑");
  }

  pairingSequence += 1;
  const sessionId = `session_${agentId}_${pairingSequence}`;
  const code = `PAIR-${1000 + pairingSequence}`;
  pairingSessions.set(sessionId, { agentId, code, deviceName });

  return {
    sessionId,
    code,
    agentId
  };
}

export async function confirmPairing(sessionId: string, code: string): Promise<PairingTicket> {
  await Promise.resolve();

  const session = pairingSessions.get(sessionId);
  if (!session || session.code !== code) {
    throw new Error("配对码无效");
  }

  pairingSessions.delete(sessionId);
  return {
    agentId: session.agentId,
    deviceToken: `devtok_${session.agentId}`
  };
}
