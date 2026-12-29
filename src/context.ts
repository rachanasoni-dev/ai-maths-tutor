import { createContext, useContext } from "react";

export interface LiveSettings {
  speed: number;
  voice: boolean;
}

export const LiveContext = createContext<LiveSettings>({ speed: 1, voice: false });
export const useLive = () => useContext(LiveContext);
