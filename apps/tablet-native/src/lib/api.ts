import { protocolVersion, type PanelSection } from "@padhub/protocol";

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

export type PanelAction = {
  id: string;
  label: string;
  section: PanelSection;
};

export type PanelSectionModel = {
  id: PanelSection;
  title: string;
  actions: PanelAction[];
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
const mockActions: PanelAction[] = [
  { id: "action_volume_up", label: "音量 +10", section: "volume" },
  { id: "action_media_play_pause", label: "播放 / 暂停", section: "media" },
  { id: "action_open_notepad", label: "打开记事本", section: "apps" },
  { id: "action_lock_screen", label: "锁定电脑", section: "shortcuts" }
];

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

export async function fetchControlPanel(): Promise<PanelSectionModel[]> {
  await Promise.resolve();

  return [
    { id: "volume", title: "音量", actions: mockActions.filter((item) => item.section === "volume") },
    { id: "media", title: "媒体控制", actions: mockActions.filter((item) => item.section === "media") },
    { id: "apps", title: "应用启动", actions: mockActions.filter((item) => item.section === "apps") },
    {
      id: "shortcuts",
      title: "快捷操作",
      actions: mockActions.filter((item) => item.section === "shortcuts")
    }
  ];
}

export async function executeAction(actionId: string): Promise<{ actionId: string }> {
  await Promise.resolve();

  const action = mockActions.find((item) => item.id === actionId);
  if (!action) {
    throw new Error("动作不存在");
  }

  return { actionId };
}
