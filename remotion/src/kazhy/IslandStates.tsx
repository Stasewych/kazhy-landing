import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fonts, palette } from "./theme";

/**
 * Компактний острівець для секції «Як працює»: цикл станів
 * запис → обробка → Вставлено на темному фоні секції (#0a0b0d).
 */

const REC = [0, 150] as const;
const PROC = [150, 196] as const;
const DONE = [196, 262] as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const Meter: React.FC<{ env: number }> = ({ env }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, height: 32 }}>
      {new Array(7).fill(0).map((_, i) => {
        const phase = random(`is-bar-${i}`) * 6.28;
        const wave = 0.32 + 0.68 * Math.abs(Math.sin(t * 7.5 + i * 0.9 + phase));
        const h = 8 + (34 - 8) * env * wave;
        return (
          <div
            key={i}
            style={{
              width: 5.5,
              height: h,
              borderRadius: 3,
              background: palette.meterBar,
            }}
          />
        );
      })}
    </div>
  );
};

const Dots: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
      {[0, 1, 2].map((i) => {
        const y = -8 * Math.max(0, Math.sin(t * 9 - i * 0.7));
        return (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: palette.coral,
              translate: `0px ${y}px`,
            }}
          />
        );
      })}
    </div>
  );
};

export const IslandStates: React.FC = () => {
  const frame = useCurrentFrame();

  const appear = interpolate(frame, [6, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const out = interpolate(frame, [282, 300], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const vis = appear * out;

  const recOp = interpolate(
    frame,
    [REC[0], REC[0] + 4, PROC[0] - 6, PROC[0]],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const procOp = interpolate(
    frame,
    [PROC[0], PROC[0] + 6, PROC[1] - 6, PROC[1]],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const doneOp = interpolate(
    frame,
    [DONE[0], DONE[0] + 8, DONE[1], DONE[1] + 8],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const env = interpolate(
    frame,
    [REC[0], REC[0] + 14, PROC[0] - 16, PROC[0]],
    [0.15, 1, 1, 0.2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const dotPulse = 0.55 + 0.45 * Math.sin((frame / 30) * 3.9);
  const seconds = Math.min(4, Math.max(0, Math.floor((frame - REC[0]) / 30)));

  const morphAt = (at: number) =>
    interpolate(frame, [at, at + 9], [0.9, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
  let stageMorph = 1;
  if (frame >= DONE[0]) stageMorph = morphAt(DONE[0]);
  else if (frame >= PROC[0]) stageMorph = morphAt(PROC[0]);

  return (
    <AbsoluteFill
      style={{
        background: "#0a0b0d",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(60% 60% at 50% 42%, rgba(255,107,87,0.12), transparent 70%)",
        }}
      />
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center" }}
      >
        <div
          style={{
            scale: `${vis * stageMorph}`,
            opacity: vis,
            display: "flex",
            alignItems: "center",
            gap: 24,
            height: 68,
            padding: "0 34px",
            background: palette.islandBg,
            borderRadius: 34,
            boxShadow: `0 18px 46px rgba(0,0,0,0.6), ${palette.islandRing}`,
            color: "#fff",
          }}
        >
          <div
            style={{
              display: recOp > 0.01 ? "flex" : "none",
              alignItems: "center",
              gap: 22,
              opacity: recOp,
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: palette.coral,
                opacity: dotPulse,
              }}
            />
            <Meter env={env} />
            <span
              style={{
                fontFamily: fonts.mono,
                fontSize: 27,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {`0:0${seconds}`}
            </span>
          </div>

          <div
            style={{
              display: procOp > 0.01 ? "flex" : "none",
              alignItems: "center",
              gap: 20,
              opacity: procOp,
            }}
          >
            <span
              style={{ fontFamily: fonts.mono, fontSize: 25, color: "#c7ccd2" }}
            >
              чищу
            </span>
            <Dots />
          </div>

          <div
            style={{
              display: doneOp > 0.01 ? "flex" : "none",
              alignItems: "center",
              gap: 16,
              opacity: doneOp,
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: palette.green,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 13l4 4L19 7"
                  stroke="#fff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span
              style={{ fontFamily: fonts.sans, fontSize: 26, fontWeight: 600 }}
            >
              Вставлено
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
