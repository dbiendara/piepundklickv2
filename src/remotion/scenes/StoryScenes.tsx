import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PropRenderer } from "../../../assets/props/registry";
import { COLORS, SHADOWS, SPRINGS, STROKE, TYPOGRAPHY } from "../../theme/theme";
import { MascotController } from "../mascots/MascotController";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface StorySceneProps {
  isSpeaking?: boolean;
}

/** 1. phone_door_analogy: Smartphone als Haustür-Schlüssel */
const PhoneDoorAnalogyScene: React.FC<StorySceneProps> = ({ isSpeaking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const arrowP = interpolate(t, [0.55, 1.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.35 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g opacity={enter}>
      <g transform="translate(270, 315) rotate(-4)">
        <PropRenderer
          prop="smartphone"
          initialState="idle"
          state="active"
          triggerFrame={Math.round(0.45 * fps)}
          scale={1.08}
          label="Freigabe"
        />
      </g>

      {/* Gestrichelter Verbindungspfeil */}
      <g opacity={arrowP * 0.9}>
        <path
          d="M 385 305 Q 500 225 605 295"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="14 14"
        />
        <path
          d="M 588 278 L 610 296 L 584 306"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Haustür öffnet sich */}
      <g transform="translate(725, 310)">
        <PropRenderer
          prop="door"
          initialState="closed"
          state="open"
          triggerFrame={Math.round(1.0 * fps)}
          scale={1.12}
        />
      </g>

      {/* Häkchen */}
      {frame >= Math.round(1.3 * fps) && (
        <g transform={`translate(835, 175) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.85} />
        </g>
      )}

      <MascotController
        mascot="komi"
        x={135}
        y={420}
        scale={0.78}
        state={isSpeaking ? "speaking" : "idle"}
        enterFrame={Math.round(0.2 * fps)}
        isSpeaking={isSpeaking}
      />
    </g>
  );
};

/** 2. key_unlock: Goldener Schlüssel schließt Vorhängeschloss auf */
const KeyUnlockScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lockEnter = spring({ frame, fps, config: SPRINGS.pop });
  const keyFly = interpolate(t, [0.45, 1.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const easeKey = 1 - Math.pow(1 - keyFly, 3);
  const keyX = 220 + easeKey * 185;
  const keyY = 345 - Math.sin(keyFly * Math.PI) * 55;
  const keyRot = -18 + easeKey * 26;

  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.4 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g>
      <g transform="translate(170, 440) rotate(-32)" opacity={0.75}>
        <PropRenderer prop="leaf" scale={0.88} />
      </g>
      <g transform="translate(835, 440) rotate(-148)" opacity={0.75}>
        <PropRenderer prop="leaf" scale={0.88} />
      </g>

      <g transform={`translate(565, 315) scale(${0.7 + 0.3 * lockEnter})`} opacity={lockEnter}>
        <PropRenderer
          prop="padlock"
          initialState="locked"
          state="unlocked"
          triggerFrame={Math.round(1.2 * fps)}
          scale={1.32}
        />
      </g>

      <g transform={`translate(${keyX}, ${keyY}) rotate(${keyRot})`} opacity={clamp01(keyFly * 3)}>
        <PropRenderer prop="key" scale={1.15} />
      </g>

      {frame >= Math.round(1.38 * fps) && (
        <g transform={`translate(715, 200) scale(${0.4 + 0.6 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.95} />
        </g>
      )}
    </g>
  );
};

/** 3. shield_protect: Salbeigrüner Schutzschild wehrt Gefahren ab */
const ShieldProtectScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const shieldPop = spring({ frame, fps, config: SPRINGS.pop });
  const pulse = 1 + Math.sin(t * 2.4) * 0.025;
  const bumpP = interpolate(t, [0.55, 1.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const threatX = bumpP < 0.55 ? 160 + (bumpP / 0.55) * 215 : 375 - ((bumpP - 0.55) / 0.45) * 140;
  const threatAlpha = bumpP < 0.85 ? 1 : interpolate(bumpP, [0.85, 1], [1, 0]);

  return (
    <g>
      <g transform="translate(215, 440) rotate(-35)" opacity={0.75}>
        <PropRenderer prop="leaf" scale={0.95} />
      </g>
      <g transform="translate(790, 440) rotate(-145)" opacity={0.75}>
        <PropRenderer prop="leaf" scale={0.95} />
      </g>

      {/* Abprallendes Warnsymbol links */}
      {bumpP > 0.02 && bumpP < 0.99 && (
        <g transform={`translate(${threatX}, 305) rotate(${bumpP * -22})`} opacity={threatAlpha}>
          <PropRenderer prop="warning_sign" state="alert" scale={0.75} />
        </g>
      )}

      {/* Zentraler Schutzschild */}
      <g transform={`translate(515, 305) scale(${(0.55 + 0.45 * shieldPop) * pulse})`}>
        <PropRenderer
          prop="shield"
          initialState="idle"
          state="active"
          triggerFrame={Math.round(0.85 * fps)}
          scale={1.38}
        />
      </g>
    </g>
  );
};

/** 4. two_factor_locks: Zwei-Faktor-Schutz (Schlüssel + Smartphone-Code) */
const TwoFactorLocksScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const step1 = spring({ frame, fps, config: SPRINGS.gentle });
  const step2 = spring({
    frame: Math.max(0, frame - Math.round(0.55 * fps)),
    fps,
    config: SPRINGS.gentle,
  });
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.3 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g>
      {/* Schritt 1: Schloss */}
      <g transform={`translate(285, 325) scale(${0.7 + 0.3 * step1})`} opacity={step1}>
        <PropRenderer
          prop="padlock"
          initialState="locked"
          state="unlocked"
          triggerFrame={Math.round(0.5 * fps)}
          scale={1.08}
        />
        <circle cx={-85} cy={-105} r={28} fill={COLORS.slateBlue} />
        <text
          x={-85}
          y={-95}
          textAnchor="middle"
          fill={COLORS.cardBg}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontWeight={700}
          fontSize={30}
        >
          1
        </text>
      </g>

      {/* Plus-Zeichen */}
      <g transform="translate(500, 325)" opacity={step2}>
        <circle r={34} fill={COLORS.honeyLight} stroke={COLORS.honeyOchre} strokeWidth={STROKE.thin} />
        <path
          d="M -14 0 L 14 0 M 0 -14 L 0 14"
          stroke={COLORS.inkDark}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>

      {/* Schritt 2: Smartphone */}
      <g transform={`translate(715, 325) scale(${0.7 + 0.3 * step2})`} opacity={step2}>
        <PropRenderer
          prop="smartphone"
          initialState="idle"
          state="success"
          triggerFrame={Math.round(1.1 * fps)}
          scale={1.02}
          label="482 910"
        />
        <circle cx={-85} cy={-105} r={28} fill={COLORS.sageGreen} />
        <text
          x={-85}
          y={-95}
          textAnchor="middle"
          fill={COLORS.cardBg}
          fontFamily={TYPOGRAPHY.fontFamily}
          fontWeight={700}
          fontSize={30}
        >
          2
        </text>
      </g>

      {/* Gesamt-Häkchen oben */}
      {frame >= Math.round(1.25 * fps) && (
        <g transform={`translate(500, 155) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.95} />
        </g>
      )}
    </g>
  );
};

/** 5. phishing_envelope: Verdächtiger Brief + Rocco + Warnschild */
const PhishingEnvelopeScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const envEnter = spring({ frame, fps, config: SPRINGS.gentle });
  const warnPop = spring({
    frame: Math.max(0, frame - Math.round(0.95 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g>
      <g transform={`translate(455, 320) scale(${0.75 + 0.25 * envEnter})`} opacity={envEnter}>
        <PropRenderer
          prop="envelope"
          initialState="closed"
          state="alert"
          triggerFrame={Math.round(0.85 * fps)}
          scale={1.22}
          label="Dringend!"
        />
      </g>

      <MascotController
        mascot="rocco"
        x={230}
        y={350}
        scale={0.95}
        state={frame >= Math.round(1.1 * fps) ? "scared" : "sneaking"}
        enterFrame={Math.round(0.15 * fps)}
      />

      {frame >= Math.round(0.9 * fps) && (
        <g transform={`translate(715, 275) scale(${0.45 + 0.55 * clamp01(warnPop)})`}>
          <PropRenderer prop="warning_sign" state="alert" scale={1.15} />
        </g>
      )}
    </g>
  );
};

/** 6. whatsapp_scam_raccoon: Enkeltrick / WhatsApp-Betrug mit Rocco */
const WhatsappScamRaccoonScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneEnter = spring({ frame, fps, config: SPRINGS.gentle });
  const warnPop = spring({
    frame: Math.max(0, frame - Math.round(1.05 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g>
      <g transform={`translate(345, 320) scale(${0.8 + 0.2 * phoneEnter})`} opacity={phoneEnter}>
        <PropRenderer
          prop="smartphone"
          initialState="idle"
          state="alert"
          triggerFrame={Math.round(0.8 * fps)}
          scale={1.12}
          label="Neue Nr.!"
        />
      </g>

      <g transform="translate(465, 195)" opacity={phoneEnter}>
        <PropRenderer prop="whatsapp_logo" scale={0.82} />
      </g>

      <MascotController
        mascot="rocco"
        x={685}
        y={340}
        scale={1.08}
        flipX
        state={frame >= Math.round(1.15 * fps) ? "scared" : "sneaking"}
        enterFrame={Math.round(0.25 * fps)}
      />

      {frame >= Math.round(1.0 * fps) && (
        <g transform={`translate(550, 225) scale(${0.4 + 0.6 * clamp01(warnPop)})`}>
          <PropRenderer prop="warning_sign" state="alert" scale={1.0} />
        </g>
      )}
    </g>
  );
};

/** 7. phone_scan_pdf: Brief abfotografieren -> PDF */
const PhoneScanPdfScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const sheetEnter = spring({ frame, fps, config: SPRINGS.gentle });
  const camEnter = spring({
    frame: Math.max(0, frame - Math.round(0.2 * fps)),
    fps,
    config: SPRINGS.gentle,
  });
  const frameSnap = spring({
    frame: Math.max(0, frame - Math.round(0.55 * fps)),
    fps,
    config: SPRINGS.snap,
  });
  const scanSweep = interpolate(t, [0.65, 1.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowProg = interpolate(t, [1.0, 1.45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pdfPop = spring({
    frame: Math.max(0, frame - Math.round(1.05 * fps)),
    fps,
    config: SPRINGS.pop,
  });
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.4 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  const pad = 12 + (1 - clamp01(frameSnap)) * 22;

  return (
    <g>
      {/* Papierbrief */}
      <g
        transform={`translate(245, ${330 + (1 - sheetEnter) * 40}) rotate(${-6 * (1 - clamp01(frameSnap))})`}
        opacity={sheetEnter}
      >
        <rect
          x={-82}
          y={-104}
          width={164}
          height={208}
          rx={14}
          fill={COLORS.cloudPaper}
          stroke={COLORS.cardBorder}
          strokeWidth={STROKE.thin}
          filter={`url(#${SHADOWS.svgFilterId})`}
        />
        {[-70, -44, -22, 0, 24, 48, 70].map((ly, i) => (
          <rect
            key={i}
            x={-56}
            y={ly}
            width={i === 0 ? 84 : i === 6 ? 68 : 112}
            height={10}
            rx={5}
            fill={COLORS.hillFar}
          />
        ))}
        {scanSweep > 0.01 && scanSweep < 0.99 && (
          <rect
            x={-78}
            y={-96 + scanSweep * 192 - 14}
            width={156}
            height={22}
            rx={6}
            fill={COLORS.honeyLight}
            opacity={0.74}
          />
        )}
        <g opacity={clamp01(frameSnap)}>
          {[
            [-82 - pad, -104 - pad, 1, 1],
            [82 + pad, -104 - pad, -1, 1],
            [-82 - pad, 104 + pad, 1, -1],
            [82 + pad, 104 + pad, -1, -1],
          ].map(([cx, cy, dx, dy], i) => (
            <path
              key={i}
              d={`M ${cx} ${cy + dy * 24} L ${cx} ${cy} L ${cx + dx * 24} ${cy}`}
              fill="none"
              stroke={COLORS.honeyOchre}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>
      </g>

      {/* Kamera-Smartphone */}
      <g transform={`translate(405, ${265 + (1 - camEnter) * -45}) rotate(-9)`} opacity={camEnter}>
        <PropRenderer
          prop="phone_camera"
          initialState="idle"
          state="active"
          triggerFrame={Math.round(1.15 * fps)}
          scale={0.92}
        />
      </g>

      {/* Gestrichelter Bogen */}
      <g opacity={arrowProg * 0.88}>
        <path
          d="M 500 290 Q 570 225 635 285"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="12 12"
        />
        <path
          d="M 618 270 L 638 286 L 614 294"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* PDF-Dokument */}
      <g transform={`translate(755, 315) rotate(3) scale(${0.65 + 0.35 * clamp01(pdfPop)})`} opacity={clamp01(pdfPop)}>
        <PropRenderer prop="pdf_document" scale={1.1} />
      </g>

      {/* Häkchen */}
      {frame >= Math.round(1.38 * fps) && (
        <g transform={`translate(845, 195) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.88} />
        </g>
      )}
    </g>
  );
};

/** 8. mail_delivery: E-Mail / Brief fliegt vom Smartphone zum Briefkasten */
const MailDeliveryScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const flyP = interpolate(t, [0.55, 1.9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const envX = 325 + flyP * 340;
  const envY = 290 - Math.sin(flyP * Math.PI) * 145;

  return (
    <g opacity={enter}>
      <g transform="translate(300, 320) rotate(-4)">
        <PropRenderer prop="smartphone" scale={0.96} />
      </g>
      <g transform="translate(690, 325)">
        <PropRenderer
          prop="mailbox"
          initialState="closed"
          state="open"
          triggerFrame={Math.round(1.85 * fps)}
          scale={1.08}
        />
      </g>
      {flyP > 0.02 && flyP < 0.98 && (
        <g transform={`translate(${envX}, ${envY}) rotate(${-14 + flyP * 26})`}>
          <PropRenderer prop="envelope" scale={0.72} />
        </g>
      )}
    </g>
  );
};

/** 9. cloud_backup: Sicherung in die Wolke */
const CloudBackupScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const uploadP = interpolate(t, [0.5, 1.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.45 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g opacity={enter}>
      <g transform={`translate(500, ${175 + Math.sin(t * 1.5) * 4})`}>
        <PropRenderer
          prop="cloud"
          initialState="idle"
          state="success"
          triggerFrame={Math.round(1.4 * fps)}
          scale={1.25}
        />
      </g>

      {/* Aufsteigende Pfeile */}
      <g opacity={uploadP * 0.85}>
        <path
          d="M 355 340 Q 405 280 445 245"
          fill="none"
          stroke={COLORS.slateBlue}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="10 10"
        />
        <path
          d="M 645 340 Q 595 280 555 245"
          fill="none"
          stroke={COLORS.slateBlue}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="10 10"
        />
      </g>

      <g transform="translate(310, 415)">
        <PropRenderer prop="smartphone" scale={0.84} />
      </g>
      <g transform="translate(690, 415)">
        <PropRenderer prop="laptop" state="open" scale={0.86} />
      </g>

      {frame >= Math.round(1.4 * fps) && (
        <g transform={`translate(645, 130) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.85} />
        </g>
      )}
    </g>
  );
};

/** 10. wifi_waves: WLAN-Verbindung zu Smartphone & Laptop */
const WifiWavesScene: React.FC<StorySceneProps> = ({ isSpeaking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: SPRINGS.gentle });

  return (
    <g opacity={enter}>
      <g transform="translate(500, 215)">
        <PropRenderer
          prop="wifi"
          initialState="idle"
          state="active"
          triggerFrame={Math.round(0.3 * fps)}
          scale={1.32}
        />
      </g>
      <g transform="translate(275, 395)">
        <PropRenderer prop="smartphone" scale={0.88} />
      </g>
      <g transform="translate(725, 395)">
        <PropRenderer prop="laptop" state="open" scale={0.92} />
      </g>
      <MascotController
        mascot="komi"
        x={500}
        y={420}
        scale={0.82}
        state={isSpeaking ? "speaking" : "idle"}
        enterFrame={Math.round(0.2 * fps)}
        isSpeaking={isSpeaking}
      />
    </g>
  );
};

/** 11. trash_cleanup: Aufräumen & Papierkorb */
const TrashCleanupScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const dropP = interpolate(t, [0.55, 1.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const noteX = 270 + dropP * 245;
  const noteY = 270 - Math.sin(dropP * Math.PI) * 115 + dropP * 55;
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.55 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g opacity={enter}>
      {dropP < 0.96 && (
        <g transform={`translate(${noteX}, ${noteY}) rotate(${-10 + dropP * 40}) scale(${1 - dropP * 0.45})`}>
          <PropRenderer prop="sticky_note" scale={0.86} label="Alt" />
        </g>
      )}

      <g transform="translate(540, 345)">
        <PropRenderer
          prop="trash_bin"
          initialState="closed"
          state="open"
          triggerFrame={Math.round(0.4 * fps)}
          scale={1.25}
        />
      </g>

      {frame >= Math.round(1.5 * fps) && (
        <g transform={`translate(715, 225) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.95} />
        </g>
      )}
    </g>
  );
};

/** 12. battery_charge: Akku lädt sich ruhig auf */
const BatteryChargeScene: React.FC<StorySceneProps> = ({ isSpeaking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: SPRINGS.pop });

  return (
    <g opacity={enter}>
      <g transform={`translate(525, 305) scale(${0.75 + 0.25 * enter})`}>
        <PropRenderer
          prop="battery"
          initialState="charging"
          state="full"
          triggerFrame={Math.round(1.35 * fps)}
          scale={1.45}
        />
      </g>
      <MascotController
        mascot="komi"
        x={230}
        y={365}
        scale={0.95}
        state={frame >= Math.round(1.4 * fps) ? "waving" : isSpeaking ? "speaking" : "idle"}
        enterFrame={Math.round(0.15 * fps)}
        isSpeaking={isSpeaking}
      />
    </g>
  );
};

/** 13. update_wrench: Update / Wartung mit Schraubenschlüssel */
const UpdateWrenchScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const wrenchRot = Math.sin(t * 4.5) * 18;
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(1.35 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g opacity={enter}>
      <g transform="translate(460, 335)">
        <PropRenderer
          prop="laptop"
          initialState="closed"
          state="open"
          triggerFrame={Math.round(0.3 * fps)}
          scale={1.15}
          label="Update"
        />
      </g>
      <g transform={`translate(665, 250) rotate(${-20 + wrenchRot})`}>
        <PropRenderer prop="wrench" state="active" scale={1.08} />
      </g>
      {frame >= Math.round(1.3 * fps) && (
        <g transform={`translate(760, 175) scale(${0.45 + 0.55 * clamp01(checkPop)})`}>
          <PropRenderer prop="checkmark" state="success" scale={0.9} />
        </g>
      )}
    </g>
  );
};

/** 14. door_opening: Einladende Tür öffnet sich */
const DoorOpeningScene: React.FC<StorySceneProps> = ({ isSpeaking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: SPRINGS.gentle });

  return (
    <g opacity={enter}>
      <g transform="translate(565, 310)">
        <PropRenderer
          prop="door"
          initialState="closed"
          state="open"
          triggerFrame={Math.round(0.55 * fps)}
          scale={1.32}
        />
      </g>
      <MascotController
        mascot="komi"
        x={320}
        y={370}
        scale={1.05}
        state="waving"
        enterFrame={Math.round(0.2 * fps)}
        isSpeaking={isSpeaking}
      />
    </g>
  );
};

/** 15. password_overload: Zettel-Chaos vs. ein sicherer Schlüssel */
const PasswordOverloadScene: React.FC<StorySceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const wobble = Math.sin(t * 3.5) * 4;
  const keyPop = spring({
    frame: Math.max(0, frame - Math.round(1.0 * fps)),
    fps,
    config: SPRINGS.pop,
  });

  return (
    <g opacity={enter}>
      <g transform={`translate(270, 260) rotate(${-12 + wobble})`}>
        <PropRenderer prop="sticky_note" scale={0.85} label="123456" />
      </g>
      <g transform={`translate(355, 365) rotate(${8 - wobble})`}>
        <PropRenderer prop="sticky_note" scale={0.85} label="Passwort1" />
      </g>
      <g transform={`translate(225, 395) rotate(${-6 + wobble * 0.7})`}>
        <PropRenderer prop="sticky_note" scale={0.82} label="Oma1952" />
      </g>

      {/* Pfeil nach rechts */}
      <g opacity={clamp01(keyPop)}>
        <path
          d="M 465 320 L 575 320"
          stroke={COLORS.sageGreen}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="12 12"
        />
        <path
          d="M 558 304 L 580 320 L 558 336"
          fill="none"
          stroke={COLORS.sageGreen}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Ein einziger sauberer Schlüssel + Schild */}
      <g transform={`translate(715, 315) scale(${0.5 + 0.5 * clamp01(keyPop)})`} opacity={clamp01(keyPop)}>
        <PropRenderer prop="shield" state="active" scale={1.1} />
        <g transform="translate(0, 12)">
          <PropRenderer prop="key" scale={0.85} />
        </g>
      </g>
    </g>
  );
};

/** 16. generic_summary: Ruhige Zusammenfassung mit Blättern, Häkchen & Komi */
export const GenericSummaryScene: React.FC<StorySceneProps> = ({ isSpeaking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const enter = spring({ frame, fps, config: SPRINGS.gentle });
  const checkPop = spring({
    frame: Math.max(0, frame - Math.round(0.2 * fps)),
    fps,
    config: SPRINGS.pop,
  });
  const sway = Math.sin(t * 1.5) * 3.5;

  return (
    <g opacity={enter}>
      <g transform={`translate(320, 365) rotate(${-35 + sway * 0.5})`}>
        <PropRenderer prop="leaf" scale={1.18} />
      </g>
      <g transform={`translate(680, 365) rotate(${-145 - sway * 0.5})`}>
        <PropRenderer prop="leaf" scale={1.18} />
      </g>
      <g transform={`translate(500, ${280 + Math.sin(t * 2) * 3}) scale(${0.5 + 0.9 * clamp01(checkPop)})`}>
        <PropRenderer prop="checkmark" state="success" scale={1.15} />
      </g>
      <MascotController
        mascot="komi"
        x={235}
        y={395}
        scale={0.88}
        state={isSpeaking ? "speaking" : "waving"}
        enterFrame={Math.round(0.25 * fps)}
        isSpeaking={isSpeaking}
      />
    </g>
  );
};

/** 17. custom_stage: Ruhige leere Bühne für rein deklarative elements[] */
const CustomStageScene: React.FC<StorySceneProps> = () => {
  return <g />;
};

export const STORY_SCENES: Record<string, React.FC<StorySceneProps>> = {
  phone_door_analogy: PhoneDoorAnalogyScene,
  key_unlock: KeyUnlockScene,
  shield_protect: ShieldProtectScene,
  two_factor_locks: TwoFactorLocksScene,
  phishing_envelope: PhishingEnvelopeScene,
  whatsapp_scam_raccoon: WhatsappScamRaccoonScene,
  phone_scan_pdf: PhoneScanPdfScene,
  mail_delivery: MailDeliveryScene,
  cloud_backup: CloudBackupScene,
  wifi_waves: WifiWavesScene,
  trash_cleanup: TrashCleanupScene,
  battery_charge: BatteryChargeScene,
  update_wrench: UpdateWrenchScene,
  door_opening: DoorOpeningScene,
  password_overload: PasswordOverloadScene,
  generic_summary: GenericSummaryScene,
  custom_stage: CustomStageScene,
};
