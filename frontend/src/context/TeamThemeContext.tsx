"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";

export type TeamId =
  | "ferrari"
  | "redbull"
  | "mclaren"
  | "mercedes"
  | "cadillac"
  | "astonmartin"
  | "alpine"
  | "haas"
  | "racingbulls"
  | "audi"
  | "williams";

export interface TeamThemeConfig {
  id: TeamId;
  name: string;
  shortName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  surfaceTint: string;
  borderTint: string;
  darkGradient: string;
  driverName: string;
  driverNumber: string;
  secondaryDriverName: string;
  secondaryDriverNumber: string;
  chassis: string;
  engine: string;
  tagColor: string;
  titleSponsor: string;
  keySponsors: string[];
}

export const TEAM_THEMES: Record<TeamId, TeamThemeConfig> = {
  ferrari: {
    id: "ferrari",
    name: "Scuderia Ferrari HP",
    shortName: "Ferrari",
    primaryColor: "#e10600",
    secondaryColor: "#940400",
    accentColor: "#ff3b30",
    glowColor: "rgba(225, 6, 0, 0.45)",
    surfaceTint: "#180606",
    borderTint: "rgba(225, 6, 0, 0.35)",
    darkGradient: "linear-gradient(180deg, #e10600 0%, #750300 45%, #07090e 100%)",
    driverName: "Lewis Hamilton",
    driverNumber: "44",
    secondaryDriverName: "Charles Leclerc",
    secondaryDriverNumber: "16",
    chassis: "Ferrari SF-26 F1",
    engine: "Ferrari 066/12 V6 Turbo Hybrid",
    tagColor: "bg-[#e10600] text-white",
    titleSponsor: "HP",
    keySponsors: ["HP", "Shell", "Santander", "Pirelli", "Ray-Ban", "VGW Play", "Mahle"],
  },
  redbull: {
    id: "redbull",
    name: "Oracle Red Bull Racing",
    shortName: "Red Bull",
    primaryColor: "#0b132b",
    secondaryColor: "#050a17",
    accentColor: "#ffd600",
    glowColor: "rgba(255, 214, 0, 0.45)",
    surfaceTint: "#050914",
    borderTint: "rgba(255, 214, 0, 0.35)",
    darkGradient: "linear-gradient(180deg, #0b132b 0%, #050a17 45%, #02040a 100%)",
    driverName: "Max Verstappen",
    driverNumber: "01",
    secondaryDriverName: "Liam Lawson",
    secondaryDriverNumber: "30",
    chassis: "Red Bull RB21 Venturi",
    engine: "Honda RBPT 1.6L V6 Hybrid",
    tagColor: "bg-[#0b132b] text-amber-400 font-black",
    titleSponsor: "Oracle",
    keySponsors: ["Oracle", "Bybit", "Tag Heuer", "Honda", "Pirelli", "Mobil 1", "Rauch"],
  },
  mclaren: {
    id: "mclaren",
    name: "McLaren Formula 1 Team",
    shortName: "McLaren",
    primaryColor: "#ff8000",
    secondaryColor: "#9e4c00",
    accentColor: "#ffa333",
    glowColor: "rgba(255, 128, 0, 0.45)",
    surfaceTint: "#1a0f04",
    borderTint: "rgba(255, 128, 0, 0.35)",
    darkGradient: "linear-gradient(180deg, #ff8000 0%, #853e00 45%, #07090e 100%)",
    driverName: "Lando Norris",
    driverNumber: "04",
    secondaryDriverName: "Oscar Piastri",
    secondaryDriverNumber: "81",
    chassis: "McLaren MCL39 F1",
    engine: "Mercedes-AMG M15 V6 Turbo",
    tagColor: "bg-[#ff8000] text-black font-black",
    titleSponsor: "Google Chrome",
    keySponsors: ["Google Chrome", "OKX", "Monster Energy", "Pirelli", "Dell Technologies", "Cisco"],
  },
  mercedes: {
    id: "mercedes",
    name: "Mercedes-AMG PETRONAS",
    shortName: "Mercedes",
    primaryColor: "#00d2be",
    secondaryColor: "#006b61",
    accentColor: "#27f4d2",
    glowColor: "rgba(0, 210, 190, 0.45)",
    surfaceTint: "#041412",
    borderTint: "rgba(0, 210, 190, 0.35)",
    darkGradient: "linear-gradient(180deg, #00877a 0%, #004d45 45%, #07090e 100%)",
    driverName: "George Russell",
    driverNumber: "63",
    secondaryDriverName: "Kimi Antonelli",
    secondaryDriverNumber: "12",
    chassis: "Mercedes-AMG W17",
    engine: "Mercedes-AMG M17 Performance",
    tagColor: "bg-[#00d2be] text-black font-black",
    titleSponsor: "PETRONAS",
    keySponsors: ["PETRONAS", "INEOS", "TeamViewer", "Pirelli", "IWC Schaffhausen", "CrowdStrike"],
  },
  cadillac: {
    id: "cadillac",
    name: "Cadillac Formula 1 Team",
    shortName: "Cadillac",
    primaryColor: "#d97706",
    secondaryColor: "#78350f",
    accentColor: "#fbbf24",
    glowColor: "rgba(245, 158, 11, 0.45)",
    surfaceTint: "#181105",
    borderTint: "rgba(245, 158, 11, 0.35)",
    darkGradient: "linear-gradient(180deg, #d97706 0%, #692c04 45%, #07090e 100%)",
    driverName: "Valtteri Bottas",
    driverNumber: "77",
    secondaryDriverName: "Sergio Perez",
    secondaryDriverNumber: "11",
    chassis: "Cadillac CVO-01",
    engine: "General Motors / Ferrari Spec Hybrid",
    tagColor: "bg-[#d97706] text-black font-black",
    titleSponsor: "General Motors Performance",
    keySponsors: ["GM Performance", "TWG Global", "Pirelli", "Tommy Hilfiger", "Delphi"],
  },
  astonmartin: {
    id: "astonmartin",
    name: "Aston Martin Aramco F1 Team",
    shortName: "Aston Martin",
    primaryColor: "#00594f",
    secondaryColor: "#002e29",
    accentColor: "#00ff88",
    glowColor: "rgba(0, 89, 79, 0.45)",
    surfaceTint: "#031412",
    borderTint: "rgba(0, 255, 136, 0.35)",
    darkGradient: "linear-gradient(180deg, #00594f 0%, #002e29 45%, #07090e 100%)",
    driverName: "Fernando Alonso",
    driverNumber: "14",
    secondaryDriverName: "Lance Stroll",
    secondaryDriverNumber: "18",
    chassis: "Aston Martin AMR26",
    engine: "Honda Works Turbo Hybrid 2026",
    tagColor: "bg-[#00594f] text-[#00ff88] font-black",
    titleSponsor: "Aramco",
    keySponsors: ["Aramco", "Cognizant", "Honda", "Pirelli", "Boss", "Valvoline", "JCB"],
  },
  alpine: {
    id: "alpine",
    name: "BWT Alpine Formula 1 Team",
    shortName: "Alpine",
    primaryColor: "#0090ff",
    secondaryColor: "#004580",
    accentColor: "#ff87bc",
    glowColor: "rgba(0, 144, 255, 0.45)",
    surfaceTint: "#03101c",
    borderTint: "rgba(0, 144, 255, 0.35)",
    darkGradient: "linear-gradient(180deg, #0070c9 0%, #003666 45%, #07090e 100%)",
    driverName: "Pierre Gasly",
    driverNumber: "10",
    secondaryDriverName: "Jack Doohan",
    secondaryDriverNumber: "07",
    chassis: "Alpine A526 F1",
    engine: "Mercedes-AMG Turbo Hybrid",
    tagColor: "bg-[#0090ff] text-white",
    titleSponsor: "BWT",
    keySponsors: ["BWT", "Castrol", "Kappa", "Pirelli", "Binance", "Microsoft"],
  },
  haas: {
    id: "haas",
    name: "MoneyGram Haas F1 Team",
    shortName: "Haas",
    primaryColor: "#e5e7eb",
    secondaryColor: "#9ca3af",
    accentColor: "#e10600",
    glowColor: "rgba(225, 6, 0, 0.4)",
    surfaceTint: "#141416",
    borderTint: "rgba(225, 6, 0, 0.35)",
    darkGradient: "linear-gradient(180deg, #374151 0%, #1f2937 45%, #07090e 100%)",
    driverName: "Oliver Bearman",
    driverNumber: "87",
    secondaryDriverName: "Esteban Ocon",
    secondaryDriverNumber: "31",
    chassis: "Haas VF-26",
    engine: "Ferrari 066/12 Customer Spec",
    tagColor: "bg-white text-black font-black",
    titleSponsor: "MoneyGram",
    keySponsors: ["MoneyGram", "Haas Automation", "Chipotle", "Pirelli", "Palm Angels"],
  },
  racingbulls: {
    id: "racingbulls",
    name: "Visa Cash App RB F1 Team",
    shortName: "Racing Bulls",
    primaryColor: "#1634ca",
    secondaryColor: "#0b1c75",
    accentColor: "#22c55e",
    glowColor: "rgba(22, 52, 202, 0.45)",
    surfaceTint: "#080e29",
    borderTint: "rgba(22, 52, 202, 0.35)",
    darkGradient: "linear-gradient(180deg, #1634ca 0%, #0d1f7a 45%, #07090e 100%)",
    driverName: "Yuki Tsunoda",
    driverNumber: "22",
    secondaryDriverName: "Liam Lawson",
    secondaryDriverNumber: "30",
    chassis: "VCARB 02/03",
    engine: "Honda RBPT 1.6L V6 Hybrid",
    tagColor: "bg-[#1634ca] text-white",
    titleSponsor: "Visa Cash App",
    keySponsors: ["Visa", "Cash App", "Hugo", "Red Bull", "Pirelli", "Orlen", "Tudor"],
  },
  audi: {
    id: "audi",
    name: "Audi Revolut Formula 1 Team",
    shortName: "Audi",
    primaryColor: "#d4d4d8",
    secondaryColor: "#71717a",
    accentColor: "#ff0033",
    glowColor: "rgba(255, 0, 51, 0.45)",
    surfaceTint: "#18181b",
    borderTint: "rgba(255, 0, 51, 0.35)",
    darkGradient: "linear-gradient(180deg, #27272a 0%, #18181b 45%, #07090e 100%)",
    driverName: "Nico Hülkenberg",
    driverNumber: "27",
    secondaryDriverName: "Gabriel Bortoleto",
    secondaryDriverNumber: "05",
    chassis: "Audi R26 F1",
    engine: "Audi Neuburg Works Power Unit",
    tagColor: "bg-[#ff0033] text-white font-black",
    titleSponsor: "Audi Sport / Revolut",
    keySponsors: ["Audi Sport", "Revolut", "BP / Castrol", "Pirelli", "Tag Heuer", "Klaus"],
  },
  williams: {
    id: "williams",
    name: "Williams Racing",
    shortName: "Williams",
    primaryColor: "#005aff",
    secondaryColor: "#003299",
    accentColor: "#00a0de",
    glowColor: "rgba(0, 90, 255, 0.45)",
    surfaceTint: "#050f26",
    borderTint: "rgba(0, 90, 255, 0.35)",
    darkGradient: "linear-gradient(180deg, #0045c7 0%, #002673 45%, #07090e 100%)",
    driverName: "Alex Albon",
    driverNumber: "23",
    secondaryDriverName: "Carlos Sainz",
    secondaryDriverNumber: "55",
    chassis: "Williams FW48",
    engine: "Mercedes-AMG Turbo Hybrid",
    tagColor: "bg-[#005aff] text-white",
    titleSponsor: "Komatsu / Gulf",
    keySponsors: ["Komatsu", "Gulf Oil", "Duracell", "Kraken", "Pirelli", "StepStone"],
  },
};

interface TeamThemeContextValue {
  activeTeamId: TeamId;
  theme: TeamThemeConfig;
  setTeam: (teamId: TeamId) => void;
  availableTeams: TeamThemeConfig[];
}

const TeamThemeContext = createContext<TeamThemeContextValue | null>(null);

export function TeamThemeProvider({ children }: { children: React.ReactNode }) {
  const [activeTeamId, setActiveTeamId] = useState<TeamId>("ferrari");

  const theme = useMemo(() => {
    return TEAM_THEMES[activeTeamId] || TEAM_THEMES.ferrari;
  }, [activeTeamId]);

  const availableTeams = useMemo(() => Object.values(TEAM_THEMES), []);

  // Inject CSS Custom Properties into document root
  useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.style.setProperty("--team-primary", theme.primaryColor);
      root.style.setProperty("--team-secondary", theme.secondaryColor);
      root.style.setProperty("--team-accent", theme.accentColor);
      root.style.setProperty("--team-glow", theme.glowColor);
      root.style.setProperty("--team-surface", theme.surfaceTint);
      root.style.setProperty("--team-border", theme.borderTint);
    }
  }, [theme]);

  const setTeam = (teamId: TeamId) => {
    if (TEAM_THEMES[teamId]) {
      setActiveTeamId(teamId);
    }
  };

  return (
    <TeamThemeContext.Provider value={{ activeTeamId, theme, setTeam, availableTeams }}>
      {children}
    </TeamThemeContext.Provider>
  );
}

export function useTeamTheme(): TeamThemeContextValue {
  const ctx = useContext(TeamThemeContext);
  if (!ctx) {
    return {
      activeTeamId: "ferrari",
      theme: TEAM_THEMES.ferrari,
      setTeam: () => {},
      availableTeams: Object.values(TEAM_THEMES),
    };
  }
  return ctx;
}
