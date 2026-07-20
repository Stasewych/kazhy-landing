import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Кириличний сабсет обовʼязковий: сцена україномовна.
const inter = loadInter("normal", {
  subsets: ["cyrillic", "latin"],
  weights: ["400", "500", "600", "700"],
});
const mono = loadMono("normal", {
  subsets: ["cyrillic", "latin"],
  weights: ["400", "500"],
});

export const fonts = {
  sans: inter.fontFamily,
  mono: mono.fontFamily,
};

// Значення один-в-один зі styles.css сайту, щоб відео злилося з мокапом.
export const palette = {
  coral: "#ff6b57",
  coralBright: "#ff8571",
  screenGradient: "linear-gradient(160deg, #0f1830, #0a1526 60%, #081120)",
  wall:
    "radial-gradient(80% 90% at 20% 15%, rgba(33,143,219,0.5), transparent 55%)," +
    "radial-gradient(70% 80% at 85% 30%, rgba(255,107,87,0.28), transparent 55%)," +
    "linear-gradient(165deg, #0e3a72, #052247 70%)",
  wallLines:
    "repeating-linear-gradient(100deg, transparent 0 96px, rgba(255,255,255,0.02) 96px 98px)",
  menubarBg: "rgba(0,0,0,0.25)",
  menubarText: "rgba(255,255,255,0.72)",
  islandBg: "#000000",
  islandRing: "inset 0 0 0 1px rgba(255,255,255,0.12)",
  meterBar: "rgba(255,255,255,0.85)",
  winBg: "rgba(16,18,22,0.94)",
  winBorder: "rgba(255,255,255,0.09)",
  winBorderSoft: "rgba(255,255,255,0.055)",
  trafficRed: "#ff5f57",
  trafficYellow: "#febc2e",
  trafficGreen: "#28c840",
  winTitle: "#6b7178",
  bodyText: "#dfe3e8",
  green: "#28c840",
};
