import type { JitsiMeetExternalAPI } from '@jitsi/react-sdk';

// Jitsi API options type
export interface JitsiOptions {
  roomName: string;
  width?: string | number;
  height?: string | number;
  parentNode?: HTMLElement;
  userInfo?: {
    displayName?: string;
    email?: string;
  };
  configOverwrite?: Record<string, any>;
  interfaceConfigOverwrite?: Record<string, any>;
  jwt?: string;
  userId?: string;
  isModerator?: boolean;
}

// Event types for Jitsi listeners
export interface ParticipantEvent {
  participant: {
    id: string;
    displayName: string;
  };
}

// UseJitsi hook return type
export interface UseJitsiReturn {
  initializeJitsi: (options: JitsiOptions) => Promise<void>;
  jitsiReady: boolean;
  api: JitsiMeetExternalAPI | null;
}

// Additional Jitsi event types
export type JitsiEvent = 'videoConferenceJoined' | 'participantJoined' | 'participantLeft' | 'readyToClose';
