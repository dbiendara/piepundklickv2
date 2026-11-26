import React from "react";
import { COLORS, SHADOWS, TYPOGRAPHY } from "../../src/theme/theme";
import { KomiRig } from "./mascots/KomiRig";
import { RoccoRig } from "./mascots/RoccoRig";
import { Door } from "./objects/Door";
import { Envelope } from "./objects/Envelope";
import { FlowerCluster } from "./objects/FlowerCluster";
import { YellowHouse } from "./objects/YellowHouse";
import {
  Banknote,
  CallAccept,
  CallDecline,
  Car,
  Dog,
  Leaf,
  PhoneCall,
  SwipeHand,
  Teacup,
  WallClock,
} from "./objects/EverydayProps";
import { Laptop } from "./objects/Laptop";
import { Mailbox } from "./objects/Mailbox";
import { Padlock } from "./objects/Padlock";
import { TrashBin } from "./objects/TrashBin";
import { BankVault, Fingerprint, GoldenKey, Magnifier, Shield } from "./objects/SecurityProps";
import { PhoneCamera, Smartphone } from "./objects/Smartphone";
import {
  Battery,
  ChatBubble,
  Checkmark,
  Cloud,
  DesktopPc,
  Gear,
  PdfDocument,
  StickyNote,
  Tablet,
  WhatsappLogo,
  WifiRouter,
  Wrench,
} from "./objects/TechProps";
import { propTransform, type PropRegistryEntry, type PropRigProps } from "./types";

const BASE_ENTRIES: PropRegistryEntry[] = [
  // Mascots
  {
    name: "komi",
    component: KomiRig,
    states: ["idle", "speaking", "waving", "pecking", "active", "success", "alert"],
    defaultSfx: "bird_chirp",
    description: "Komi das Rotkehlchen-Maskottchen (1:1 Papierschnitt-Rig)",
    aliases: ["bird", "paper_bird"],
  },
  {
    name: "rocco",
    component: RoccoRig,
    states: ["idle", "sneaking", "scared", "alert", "speaking", "waving"],
    defaultSfx: "mascot_enter",
    description: "Rocco der freundliche Waschbär-Gauner (Schleichen & Erschrecken)",
    aliases: ["raccoon", "paper_raccoon"],
  },

  // Core Rigged Objects
  {
    name: "padlock",
    component: Padlock,
    states: ["locked", "unlocked", "open", "success"],
    defaultSfx: "lock_open",
    description: "Vorhängeschloss mit federndem Bügel",
    aliases: ["lock"],
  },
  {
    name: "door",
    component: Door,
    states: ["closed", "open", "unlocked"],
    defaultSfx: "door_open",
    description: "Terrakotta-Haustür, die perspektivisch aufschwingt",
    aliases: ["front_door", "opening_door"],
  },
  {
    name: "laptop",
    component: Laptop,
    states: ["closed", "open", "active", "success", "alert"],
    defaultSfx: "click",
    description: "Klappbarer Papierschnitt-Laptop mit optionalem Bildschirm-Label",
    aliases: ["mini_laptop", "laptop_front"],
  },
  {
    name: "trash_bin",
    component: TrashBin,
    states: ["closed", "open", "active"],
    defaultSfx: "trash_drop",
    description: "Papierkorb mit federndem Deckel",
    aliases: ["trash"],
  },
  {
    name: "smartphone",
    component: Smartphone,
    states: ["idle", "active", "alert", "success"],
    defaultSfx: "notification",
    description: "Smartphone mit App-Kacheln, Label & Status-Badge",
    aliases: ["phone"],
  },
  {
    name: "phone_camera",
    component: PhoneCamera,
    states: ["idle", "active", "success"],
    defaultSfx: "camera_shutter",
    description: "Smartphone-Rückseite mit Kameralinsen & Honig-Blitz",
    aliases: ["camera"],
  },
  {
    name: "envelope",
    component: Envelope,
    states: ["closed", "open", "active", "alert"],
    defaultSfx: "mail_whoosh",
    description: "Briefumschlag mit aufklappender Lasche & Brief",
    aliases: ["mail", "letter"],
  },
  {
    name: "mailbox",
    component: Mailbox,
    states: ["closed", "open", "active"],
    defaultSfx: "mail_whoosh",
    description: "Terrakotta-Briefkasten mit Klappe & Fähnchen",
  },

  // Security Props
  {
    name: "shield",
    component: Shield,
    states: ["idle", "active", "success", "alert"],
    defaultSfx: "shield_bump",
    description: "Salbeigrüner Schutzschild mit Puls-Glow",
  },
  {
    name: "golden_key",
    component: GoldenKey,
    states: ["idle", "active", "unlocked", "success"],
    defaultSfx: "lock_click",
    description: "Goldener Schlüssel mit Dreh- & Funkel-Animation",
    aliases: ["key"],
  },
  {
    name: "bank_vault",
    component: BankVault,
    states: ["locked", "closed", "unlocked", "open"],
    defaultSfx: "vault_click",
    description: "Tresor mit drehendem Rad und öffnender Tür",
    aliases: ["vault"],
  },
  {
    name: "magnifier",
    component: Magnifier,
    states: ["idle", "active", "alert"],
    defaultSfx: "pop_soft",
    description: "Lupe mit sanfter Suchbewegung",
    aliases: ["magnifying_glass", "search"],
  },
  {
    name: "fingerprint",
    component: Fingerprint,
    states: ["idle", "active", "success"],
    defaultSfx: "chime_soft",
    description: "Fingerabdruck-Sensor für Passkey-Szenen",
  },

  // Tech Props
  {
    name: "wifi_router",
    component: WifiRouter,
    states: ["idle", "active", "alert", "success"],
    defaultSfx: "signal_ping",
    description: "WLAN-Router mit pulsierenden Funkwellen",
    aliases: ["router", "wifi"],
  },
  {
    name: "battery",
    component: Battery,
    states: ["empty", "charging", "full", "alert"],
    defaultSfx: "power_up",
    description: "Batterie / Akku mit animierten Ladebalken",
  },
  {
    name: "pdf_document",
    component: PdfDocument,
    states: ["idle", "active", "success"],
    defaultSfx: "paper_slide",
    description: "PDF-Dokument mit Eselsohr & Terrakotta-Band",
    aliases: ["pdf", "document"],
  },
  {
    name: "sticky_note",
    component: StickyNote,
    states: ["idle", "active"],
    defaultSfx: "paper_slide",
    description: "Gelbe Haftnotiz mit optionalem Label",
    aliases: ["note", "postit"],
  },
  {
    name: "chat_bubble",
    component: ChatBubble,
    states: ["idle", "active", "alert"],
    defaultSfx: "notification",
    description: "Chat-Sprechblase mit optionalem Text-Label",
    aliases: ["message", "bubble"],
  },
  {
    name: "cloud",
    component: Cloud,
    states: ["idle", "active", "success"],
    defaultSfx: "pop_soft",
    description: "Papierschnitt-Wolke (Cloud-Speicher)",
  },
  {
    name: "whatsapp_logo",
    component: WhatsappLogo,
    states: ["idle", "active"],
    defaultSfx: "notification",
    description: "Grüne Messenger-Blase (WhatsApp-Stil)",
    aliases: ["whatsapp"],
  },
  {
    name: "tablet",
    component: Tablet,
    states: ["idle", "active"],
    defaultSfx: "click",
    description: "Tablet im Querformat mit optionalem Label",
  },
  {
    name: "desktop_pc",
    component: DesktopPc,
    states: ["idle", "active"],
    defaultSfx: "click",
    description: "Desktop-Computer mit Bildschirm & Standfuß",
    aliases: ["desktop", "pc", "monitor"],
  },
  {
    name: "wrench",
    component: Wrench,
    states: ["idle", "active"],
    defaultSfx: "wrench_ratchet",
    description: "Schraubenschlüssel für Updates & Einstellungen",
  },
  {
    name: "gear",
    component: Gear,
    states: ["idle", "active"],
    defaultSfx: "click",
    description: "Drehendes Zahnrad für Einstellungen",
    aliases: ["settings"],
  },
  {
    name: "checkmark",
    component: Checkmark,
    states: ["idle", "active", "success"],
    defaultSfx: "success",
    description: "Salbeigrüner Haken-Badge",
    aliases: ["checkmark_badge", "check"],
  },

  // Everyday Props
  {
    name: "wall_clock",
    component: WallClock,
    states: ["idle", "active"],
    defaultSfx: "clock_tick",
    description: "Wanduhr mit tickenden Zeigern",
    aliases: ["clock"],
  },
  {
    name: "banknote",
    component: Banknote,
    states: ["idle", "active"],
    defaultSfx: "paper_slide",
    description: "Geldschein mit optionalem Label",
    aliases: ["money", "euro"],
  },
  {
    name: "car",
    component: Car,
    states: ["idle", "active"],
    defaultSfx: "car_pass",
    description: "Freundliches Papierschnitt-Auto",
    aliases: ["paper_car"],
  },
  {
    name: "dog",
    component: Dog,
    states: ["idle", "active"],
    defaultSfx: "dog_bark",
    description: "Freundlicher Papierschnitt-Hund",
    aliases: ["paper_dog"],
  },
  {
    name: "teacup",
    component: Teacup,
    states: ["idle", "active"],
    defaultSfx: "pop_soft",
    description: "Warme Teetasse mit aufsteigendem Dampf",
    aliases: ["tea", "cup"],
  },
  {
    name: "leaf",
    component: Leaf,
    states: ["idle", "active"],
    defaultSfx: "paper_slide",
    description: "Salbeigrünes Papierschnitt-Blatt",
  },
  {
    name: "swipe_hand",
    component: SwipeHand,
    states: ["idle", "active"],
    defaultSfx: "whoosh",
    description: "Tipp- und Wisch-Hand-Geste",
    aliases: ["hand"],
  },
  {
    name: "phone_call",
    component: PhoneCall,
    states: ["idle", "active", "alert"],
    defaultSfx: "notification",
    description: "Klingelnder Telefonhörer",
    aliases: ["call"],
  },
  {
    name: "call_accept",
    component: CallAccept,
    states: ["idle", "active"],
    defaultSfx: "click",
    description: "Grüner Annehmen-Button",
  },
  {
    name: "call_decline",
    component: CallDecline,
    states: ["idle", "active"],
    defaultSfx: "error",
    description: "Roter Auflegen-Button",
  },
  {
    name: "yellow_house",
    component: YellowHouse,
    states: ["idle", "active", "open", "success"],
    defaultSfx: "pop",
    description: "Honiggelbes Papierschnitt-Haus mit aufleuchtenden Fenstern und Schornstein",
    aliases: ["house"],
  },
  {
    name: "flower_cluster",
    component: FlowerCluster,
    states: ["closed", "open", "active", "idle"],
    defaultSfx: "pop_soft",
    description: "Bunte Papierschnitt-Blumen, die federnd aufblühen",
    aliases: ["flowers", "blossom"],
  },
];

/**
 * Zentrale Prop-Registry (inkl. aller v1- & v2-Aliase).
 */
export const PROP_REGISTRY: Record<string, PropRegistryEntry> = {};

for (const entry of BASE_ENTRIES) {
  const key = entry.name.toLowerCase();
  PROP_REGISTRY[key] = entry;
  if (entry.aliases) {
    for (const alias of entry.aliases) {
      PROP_REGISTRY[alias.toLowerCase()] = entry;
    }
  }
}

export function hasProp(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(PROP_REGISTRY, name.trim().toLowerCase());
}

export function listPropNames(): string[] {
  return Object.keys(PROP_REGISTRY).sort();
}

/**
 * Geschmackvolle Papierschnitt-Fallback-Karte, falls ein unbekannter Prop-Name angefordert wird.
 * Verhindert Crashes in Remotion Studio & Render.
 */
const FallbackPropCard: React.FC<{ name: string; label?: string; scale?: number; flipX?: boolean }> = ({
  name,
  label,
  scale = 1,
  flipX = false,
}) =>
  React.createElement(
    "g",
    { transform: propTransform(scale, flipX) },
    React.createElement("rect", {
      x: -96,
      y: -60,
      width: 192,
      height: 120,
      rx: 18,
      fill: COLORS.cardBg,
      stroke: COLORS.cardBorder,
      strokeWidth: 4,
      strokeDasharray: "10 6",
      style: { filter: SHADOWS.paperDrop(8, 14, 0.16) },
    }),
    React.createElement("rect", {
      x: -56,
      y: -44,
      width: 112,
      height: 22,
      rx: 11,
      fill: COLORS.honeyLight,
    }),
    React.createElement(
      "text",
      {
        x: 0,
        y: -32,
        textAnchor: "middle",
        dominantBaseline: "middle",
        fill: COLORS.inkDark,
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 12,
        fontWeight: TYPOGRAPHY.weights.bold,
      },
      "PROP"
    ),
    React.createElement(
      "text",
      {
        x: 0,
        y: 8,
        textAnchor: "middle",
        dominantBaseline: "middle",
        fill: COLORS.inkDark,
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 18,
        fontWeight: TYPOGRAPHY.weights.semiBold,
      },
      label ?? name
    )
  );

export const PropRenderer: React.FC<{ prop: string } & PropRigProps> = ({ prop, ...rigProps }) => {
  const key = prop.trim().toLowerCase();
  const entry = PROP_REGISTRY[key];
  if (!entry) {
    return React.createElement(FallbackPropCard, {
      name: prop,
      label: rigProps.label,
      scale: rigProps.scale,
      flipX: rigProps.flipX,
    });
  }
  return React.createElement(entry.component, rigProps);
};
