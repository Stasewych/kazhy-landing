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
 * Hero-сцена: верхня смуга Mac з нотчем. Острівець проходить цикл
 * запис → обробка → «Вставлено», а в вікно застосунку друкується
 * чистий текст. Непрозорий рендер (фон вбудований), зациклений.
 */

const SENTENCE =
  "Дивись, зустріч перенесемо на четвер, бо в середу в мене дедлайн по фічі.";
const WORDS = SENTENCE.split(" ");

// Межі фаз у кадрах (30 fps, 360 кадрів = 12 c).
const APPEAR = [6, 24] as const;
const REC = [24, 176] as const;
const PROC = [176, 214] as const;
const TYPE = [214, 322] as const;
const RESET = [332, 360] as const;

const ease = Easing.bezier(0.16, 1, 0.3, 1);

const Wall: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: palette.screenGradient }} />
    <AbsoluteFill style={{ background: palette.wall }} />
    <AbsoluteFill style={{ background: palette.wallLines }} />
  </AbsoluteFill>
);

const Menubar: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 44,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 26px",
      fontFamily: fonts.sans,
      fontSize: 19,
      fontWeight: 500,
      color: palette.menubarText,
      background: palette.menubarBg,
      zIndex: 2,
    }}
  >
    <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
      <span style={{ fontWeight: 700, color: "#fff" }}>Кажи</span>
      <span>Файл</span>
      <span>Редагувати</span>
      <span>Вікно</span>
    </div>
    <span style={{ fontVariantNumeric: "tabular-nums" }}>Нд 9:41</span>
  </div>
);

const Meter: React.FC<{ env: number }> = ({ env }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 26 }}>
      {new Array(7).fill(0).map((_, i) => {
        const phase = random(`bar-${i}`) * 6.28;
        const wave = 0.32 + 0.68 * Math.abs(Math.sin(t * 7.5 + i * 0.9 + phase));
        const h = 7 + (28 - 7) * env * wave;
        return (
          <div
            key={i}
            style={{
              width: 4.5,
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

const ProcessingDots: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      {[0, 1, 2].map((i) => {
        const y = -6 * Math.max(0, Math.sin(t * 9 - i * 0.7));
        return (
          <div
            key={i}
            style={{
              width: 10,
              height: 10,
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

const Island: React.FC = () => {
  const frame = useCurrentFrame();

  // Поява на старті й згортання в кінці (для безшовного циклу).
  const appear = interpolate(frame, [APPEAR[0], APPEAR[1]], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const reset = interpolate(frame, [RESET[0], RESET[1]], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const vis = appear * reset;

  // Морф-«поп» при кожній зміні стану острівця.
  const morphAt = (at: number) =>
    interpolate(frame, [at, at + 9], [0.9, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });

  // Стан і його прозорість (кросфейд між станами).
  const recOp = interpolate(
    frame,
    [REC[0], REC[0] + 6, PROC[0] - 6, PROC[0]],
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
    [PROC[1], PROC[1] + 8, RESET[0], RESET[0] + 10],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Рівень мікрофона: наростає й спадає в межах запису.
  const env = interpolate(
    frame,
    [REC[0], REC[0] + 14, REC[1] - 16, REC[1]],
    [0, 1, 1, 0.2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Пульс крапки запису.
  const dotPulse = 0.55 + 0.45 * Math.sin((frame / 30) * 3.9);

  const seconds = Math.min(
    5,
    Math.max(0, Math.floor((frame - REC[0]) / 30)),
  );

  let stageMorph = 1;
  if (frame >= PROC[1]) stageMorph = morphAt(PROC[1]);
  else if (frame >= PROC[0]) stageMorph = morphAt(PROC[0]);
  else if (frame >= REC[0]) stageMorph = morphAt(REC[0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 14,
        left: "50%",
        translate: "-50% 0",
        scale: `${vis * stageMorph}`,
        opacity: vis,
        display: "flex",
        alignItems: "center",
        gap: 20,
        height: 52,
        padding: "0 26px",
        background: palette.islandBg,
        borderRadius: 26,
        boxShadow: `0 12px 34px rgba(0,0,0,0.55), ${palette.islandRing}`,
        color: "#fff",
        zIndex: 5,
      }}
    >
      {/* Запис */}
      <div
        style={{
          display: recOp > 0.01 ? "flex" : "none",
          alignItems: "center",
          gap: 18,
          opacity: recOp,
        }}
      >
        <div
          style={{
            width: 13,
            height: 13,
            borderRadius: "50%",
            background: palette.coral,
            opacity: dotPulse,
          }}
        />
        <Meter env={env} />
        <span
          style={{
            fontFamily: fonts.mono,
            fontSize: 21,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {`0:0${seconds}`}
        </span>
      </div>

      {/* Обробка */}
      <div
        style={{
          display: procOp > 0.01 ? "flex" : "none",
          alignItems: "center",
          gap: 16,
          opacity: procOp,
        }}
      >
        <span style={{ fontFamily: fonts.mono, fontSize: 20, color: "#c7ccd2" }}>
          чищу
        </span>
        <ProcessingDots />
      </div>

      {/* Готово */}
      <div
        style={{
          display: doneOp > 0.01 ? "flex" : "none",
          alignItems: "center",
          gap: 14,
          opacity: doneOp,
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: palette.green,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span style={{ fontFamily: fonts.sans, fontSize: 20, fontWeight: 600 }}>
          Вставлено
        </span>
      </div>
    </div>
  );
};

const Mockwin: React.FC = () => {
  const frame = useCurrentFrame();

  const typed = interpolate(frame, [TYPE[0], TYPE[1]], [0, WORDS.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  const count = Math.floor(typed);
  const text = WORDS.slice(0, count).join(" ");

  const textFade = interpolate(
    frame,
    [RESET[0], RESET[1] - 4],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Курсор блимає, поки не друкує; під час друку — суцільний.
  const typing = frame >= TYPE[0] && frame < TYPE[1];
  const blink = Math.sin((frame / 30) * 7) > 0 ? 1 : 0;
  const cursorOpacity = typing ? 1 : blink;

  const winIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 0,
        translate: "-50% 0",
        width: "74%",
        background: palette.winBg,
        border: `1px solid ${palette.winBorder}`,
        borderBottom: "none",
        borderRadius: "20px 20px 0 0",
        overflow: "hidden",
        opacity: winIn,
        zIndex: 3,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "17px 22px",
          borderBottom: `1px solid ${palette.winBorderSoft}`,
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <span style={dot(palette.trafficRed)} />
          <span style={dot(palette.trafficYellow)} />
          <span style={dot(palette.trafficGreen)} />
        </div>
        <span
          style={{
            marginLeft: 8,
            fontFamily: fonts.mono,
            fontSize: 18,
            color: palette.winTitle,
          }}
        >
          Повідомлення
        </span>
      </div>
      <div style={{ padding: "30px 30px 46px", minHeight: 150 }}>
        <p
          style={{
            margin: 0,
            fontFamily: fonts.sans,
            fontSize: 26,
            lineHeight: 1.55,
            color: palette.bodyText,
            opacity: textFade,
          }}
        >
          {text}
          <span
            style={{
              display: "inline-block",
              width: 3,
              height: "1.05em",
              background: palette.coral,
              verticalAlign: "text-bottom",
              marginLeft: 2,
              opacity: cursorOpacity,
            }}
          />
        </p>
      </div>
    </div>
  );
};

const dot = (bg: string): React.CSSProperties => ({
  width: 15,
  height: 15,
  borderRadius: "50%",
  background: bg,
  display: "inline-block",
});

export const HeroScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#081120", overflow: "hidden" }}>
      <Wall />
      <Menubar />
      <Island />
      <Mockwin />
    </AbsoluteFill>
  );
};
