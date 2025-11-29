export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  duration: number; // in seconds
  audioSrc?: string; // URL for local audio files (Blob URL)
}

export interface Position {
  x: number;
  y: number;
}

export enum ControlState {
  IDLE = 'IDLE',
  DRAGGING = 'DRAGGING',
  EXPANDED = 'EXPANDED'
}

export interface ShutterSettings {
  backgroundColor: string;
  iconColor: string;
  opacity: number;
  sizeScale: number;
  snapToEdges: boolean;
  showOverApps: boolean;
  pulseAnimation: boolean;
  sidebarTheme: 'black' | 'red' | 'green' | 'yellow' | 'white' | 'dark';
}