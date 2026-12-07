/**
 * PitWall OS — Centralized Multi-Source Motorsport Media Registry
 * 
 * Provides multi-tier fallback architecture:
 * Tier 1: Official Formula 1 / Constructor Press CDNs (media.formula1.com, redbullcontentpool.com)
 * Tier 2: Contemporary 2024–2026 Grand Prix Editorial Archives (upload.wikimedia.org, images.unsplash.com)
 * Tier 3: Local Offline Optimized Asset Fallbacks (/images/...)
 */

export interface MediaAssetSource {
  primary: string;
  secondary: string;
  tertiary?: string;
  localFallback?: string;
}

export interface DriverMediaItem {
  id: string;
  name: string;
  number: string;
  team: string;
  teamColor: string;
  accentColor: string;
  country: string;
  portrait: MediaAssetSource;
  car: MediaAssetSource;
  helmetVisorColor?: string;
}

export interface ConstructorMediaItem {
  id: string;
  name: string;
  chassis: string;
  powerUnit: string;
  color: string;
  accentColor: string;
  titleSponsor: string;
  sponsors: string[];
  carImage: MediaAssetSource;
  liveryLogo?: string;
}

export interface CircuitMediaItem {
  id: string;
  name: string;
  location: string;
  corners: string;
  length: string;
  tag: string;
  tagColor: string;
  imagery: MediaAssetSource;
}

export const DRIVER_MEDIA: Record<string, DriverMediaItem> = {
  HAMILTON: {
    id: "HAM",
    name: "Lewis Hamilton",
    number: "44",
    team: "Scuderia Ferrari HP",
    teamColor: "#e10600",
    accentColor: "#ff3b30",
    country: "GBR",
    helmetVisorColor: "#ffee00",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LEWHAM01_Lewis_Hamilton/lewham01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/3/39/Lewis_Hamilton_2024_Chinese_GP.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  VERSTAPPEN: {
    id: "VER",
    name: "Max Verstappen",
    number: "01",
    team: "Oracle Red Bull Racing",
    teamColor: "#1d3284",
    accentColor: "#3655d8",
    country: "NED",
    helmetVisorColor: "#ff8000",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/e/e7/Max_Verstappen_2024_Chinese_GP_%28cropped%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/c/c2/2026_Chinese_GP_-_Red_Bull_-_Max_Verstappen_-_FP1.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  LECLERC: {
    id: "LEC",
    name: "Charles Leclerc",
    number: "16",
    team: "Scuderia Ferrari HP",
    teamColor: "#e10600",
    accentColor: "#ff4d40",
    country: "MON",
    helmetVisorColor: "#ffffff",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/C/CHALEC01_Charles_Leclerc/chalec01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/1/1a/2024_Spanish_Grand_Prix_%2853811183158%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  NORRIS: {
    id: "NOR",
    name: "Lando Norris",
    number: "04",
    team: "McLaren Formula 1 Team",
    teamColor: "#ff8000",
    accentColor: "#ffa333",
    country: "GBR",
    helmetVisorColor: "#70ff00",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LANNOR01_Lando_Norris/lannor01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/a/ae/Lando_Norris%2CChinese_GP_2024.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  RUSSELL: {
    id: "RUS",
    name: "George Russell",
    number: "63",
    team: "Mercedes-AMG PETRONAS",
    teamColor: "#00d2be",
    accentColor: "#27f4d2",
    country: "GBR",
    helmetVisorColor: "#00d2be",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/G/GEORUS01_George_Russell/georus01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/7/7f/George_Russell_2022.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  BOTTAS: {
    id: "BOT",
    name: "Valtteri Bottas",
    number: "77",
    team: "Cadillac Formula 1 Team",
    teamColor: "#d97706",
    accentColor: "#fbbf24",
    country: "FIN",
    helmetVisorColor: "#38bdf8",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/V/VALBOT01_Valtteri_Bottas/valbot01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  GASLY: {
    id: "GAS",
    name: "Pierre Gasly",
    number: "10",
    team: "BWT Alpine Formula 1 Team",
    teamColor: "#0090ff",
    accentColor: "#ff87bc",
    country: "FRA",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/P/PIEGAS01_Pierre_Gasly/piegas01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  BEARMAN: {
    id: "BEA",
    name: "Oliver Bearman",
    number: "87",
    team: "MoneyGram Haas F1 Team",
    teamColor: "#e5e7eb",
    accentColor: "#e10600",
    country: "GBR",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/O/OLIBEA01_Oliver_Bearman/olibea01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  TSUNODA: {
    id: "TSU",
    name: "Yuki Tsunoda",
    number: "22",
    team: "Visa Cash App RB",
    teamColor: "#1634ca",
    accentColor: "#22c55e",
    country: "JPN",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/Y/YUKTSU01_Yuki_Tsunoda/yuktsu01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  HULKENBERG: {
    id: "HUL",
    name: "Nico Hülkenberg",
    number: "27",
    team: "Audi Revolut Formula 1 Team",
    teamColor: "#d4d4d8",
    accentColor: "#ff0033",
    country: "GER",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/N/NICHUL01_Nico_Hulkenberg/nichul01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  ALBON: {
    id: "ALB",
    name: "Alex Albon",
    number: "23",
    team: "Williams Racing",
    teamColor: "#005aff",
    accentColor: "#00a0de",
    country: "THA",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/A/ALEALB01_Alexander_Albon/alealb01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  ALONSO: {
    id: "ALO",
    name: "Fernando Alonso",
    number: "14",
    team: "Aston Martin Aramco F1 Team",
    teamColor: "#00594f",
    accentColor: "#00ff88",
    country: "ESP",
    portrait: {
      primary: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/F/FERALO01_Fernando_Alonso/feralo01.png",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
    car: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
};

export const CONSTRUCTOR_MEDIA: Record<string, ConstructorMediaItem> = {
  ferrari: {
    id: "ferrari",
    name: "Scuderia Ferrari HP",
    chassis: "Ferrari SF-26 F1",
    powerUnit: "Ferrari 066/12 V6 Turbo Hybrid",
    color: "#e10600",
    accentColor: "#ff3b30",
    titleSponsor: "HP",
    sponsors: ["HP", "Shell", "Santander", "Pirelli", "Ray-Ban", "VGW Play"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  redbull: {
    id: "redbull",
    name: "Oracle Red Bull Racing",
    chassis: "Red Bull RB21 Venturi",
    powerUnit: "Honda RBPT 1.6L V6 Hybrid",
    color: "#1d3284",
    accentColor: "#3655d8",
    titleSponsor: "Oracle",
    sponsors: ["Oracle", "Bybit", "Tag Heuer", "Honda", "Pirelli", "Mobil 1"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/c/c2/2026_Chinese_GP_-_Red_Bull_-_Max_Verstappen_-_FP1.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  mclaren: {
    id: "mclaren",
    name: "McLaren Formula 1 Team",
    chassis: "McLaren MCL39 F1",
    powerUnit: "Mercedes-AMG M15 V6 Turbo Hybrid",
    color: "#ff8000",
    accentColor: "#ffa333",
    titleSponsor: "Google Chrome",
    sponsors: ["Google Chrome", "OKX", "Monster Energy", "Pirelli", "Dell"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  mercedes: {
    id: "mercedes",
    name: "Mercedes-AMG PETRONAS",
    chassis: "Mercedes-AMG F1 W17 E",
    powerUnit: "Mercedes-AMG M17 Performance",
    color: "#00d2be",
    accentColor: "#27f4d2",
    titleSponsor: "PETRONAS",
    sponsors: ["PETRONAS", "INEOS", "TeamViewer", "Pirelli", "IWC Schaffhausen"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  cadillac: {
    id: "cadillac",
    name: "Cadillac Formula 1 Team",
    chassis: "Cadillac CVO-01",
    powerUnit: "General Motors / Ferrari Spec Hybrid",
    color: "#d97706",
    accentColor: "#fbbf24",
    titleSponsor: "General Motors Performance",
    sponsors: ["GM Performance", "TWG Global", "Pirelli", "Tommy Hilfiger"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  astonmartin: {
    id: "astonmartin",
    name: "Aston Martin Aramco F1 Team",
    chassis: "Aston Martin AMR26",
    powerUnit: "Honda Works Turbo Hybrid 2026",
    color: "#00594f",
    accentColor: "#00ff88",
    titleSponsor: "Aramco",
    sponsors: ["Aramco", "Cognizant", "Honda", "Pirelli", "Boss", "Valvoline"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  alpine: {
    id: "alpine",
    name: "BWT Alpine Formula 1 Team",
    chassis: "Alpine A526 F1",
    powerUnit: "Mercedes-AMG Turbo Hybrid",
    color: "#0090ff",
    accentColor: "#ff87bc",
    titleSponsor: "BWT",
    sponsors: ["BWT", "Castrol", "Kappa", "Pirelli", "Binance"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lando_Norris_2022_Formula_One_tests_Barcelona.jpg/1280px-Lando_Norris_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  haas: {
    id: "haas",
    name: "MoneyGram Haas F1 Team",
    chassis: "Haas VF-26",
    powerUnit: "Ferrari 066/12 Customer Spec",
    color: "#e5e7eb",
    accentColor: "#e10600",
    titleSponsor: "MoneyGram",
    sponsors: ["MoneyGram", "Haas Automation", "Chipotle", "Pirelli"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/9/94/Ferrari_SF-26_of_Lewis_Hamilton_%28028A8067%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  racingbulls: {
    id: "racingbulls",
    name: "Visa Cash App RB F1 Team",
    chassis: "VCARB 02/03",
    powerUnit: "Honda RBPT 1.6L V6 Hybrid",
    color: "#1634ca",
    accentColor: "#22c55e",
    titleSponsor: "Visa Cash App",
    sponsors: ["Visa", "Cash App", "Hugo", "Red Bull", "Pirelli", "Orlen"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg/1280px-Max_Verstappen_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  audi: {
    id: "audi",
    name: "Audi Revolut Formula 1 Team",
    chassis: "Audi R26 F1",
    powerUnit: "Audi Neuburg Works Power Unit",
    color: "#d4d4d8",
    accentColor: "#ff0033",
    titleSponsor: "Audi Sport / Revolut",
    sponsors: ["Audi Sport", "Revolut", "BP / Castrol", "Pirelli", "Tag Heuer"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  williams: {
    id: "williams",
    name: "Williams Racing",
    chassis: "Williams FW48",
    powerUnit: "Mercedes-AMG Turbo Hybrid",
    color: "#005aff",
    accentColor: "#00a0de",
    titleSponsor: "Komatsu / Gulf",
    sponsors: ["Komatsu", "Gulf Oil", "Duracell", "Kraken", "Pirelli"],
    carImage: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/George_Russell_2022_Formula_One_tests_Barcelona.jpg/1280px-George_Russell_2022_Formula_One_tests_Barcelona.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg/800px-Formula1Gabelhofen2022_%2804%29_%28cropped2%29.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
};

export const CIRCUITS_MEDIA: CircuitMediaItem[] = [
  {
    id: "mexico",
    name: "Autódromo Hermanos Rodríguez",
    location: "Mexico City",
    corners: "17 Turns",
    length: "4.304 km",
    tag: "ROUND 20 • CURRENT",
    tagColor: "border-red-500/40 text-red-400 bg-red-500/10",
    imagery: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/d/df/Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_2015.svg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Silverstone_Racing_Circuit.jpg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
  {
    id: "silverstone",
    name: "Silverstone Circuit",
    location: "United Kingdom",
    corners: "18 Turns",
    length: "5.891 km",
    tag: "MAGGOTTS & BECKETTS",
    tagColor: "border-teal-500/40 text-teal-400 bg-teal-500/10",
    imagery: {
      primary: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Silverstone_Racing_Circuit.jpg",
      secondary: "https://upload.wikimedia.org/wikipedia/commons/d/df/Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_2015.svg",
      localFallback: "/images/f1_car_studio.jpg",
    },
  },
];
