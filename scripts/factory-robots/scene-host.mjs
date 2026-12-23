// What the extracted scene gets instead of the plugin's own helpers: a drawing with public labels,
// without titles, clicks, logos, initials or links, whatever the plugin does with them.
import {
  createElement,
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "preact/compat";

export { Fragment, useCallback, useEffect, useRef, useState };

const DROPPED_TAGS = new Set(["a", "iframe", "image", "img", "script"]);
const DROPPED_PROPS = /^(on[A-Z].*|title|type|tabIndex|role|href|src|aria-.+)$/;

export function h(tag, props, ...children) {
  if (typeof tag !== "string") return createElement(tag, props, ...children);
  if (DROPPED_TAGS.has(tag)) return null;
  const kept = Object.fromEntries(
    Object.entries(props ?? {}).filter(([name]) => !DROPPED_PROPS.test(name)),
  );
  return createElement(tag === "button" ? "span" : tag, kept, ...children);
}

// The page's font draws « · » without any width: a second space keeps it apart from what follows.
export const DOT = " ·\u00a0 ";

const LABELS = {
  houseLabelReady: "Prêtes",
  houseLabelScheduled: "Planifiées",
  houseLabelWork: "Au travail",
  houseLabelWorkOpen: "Au travail",
  houseLabelMine: "En attente",
  houseLabelBlocked: "Bloquées",
};
export const t = (key, { count } = {}) =>
  key === "houseLabelExit"
    ? "Sortie"
    : LABELS[key]
      ? `${LABELS[key]}${DOT}${count}`
      : "";
export const text = (value) => String(value ?? "");
export const when = () => "";
export const useLogo = () => undefined;
export const cardOpener = null;
export const projectInitials = () => "";
