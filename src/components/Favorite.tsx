"use client";

import { Heart } from "lucide-react";
import { useSyncExternalStore } from "react";

const key = "webbikes:favoritos";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(key, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(key, listener);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function useFavorites() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "");
  return value.split(",").filter(Boolean);
}

export default function Favorite({ id }: { id: string }) {
  const ids = useFavorites();
  const saved = ids.includes(String(id));
  function toggle() {
    const next = saved
      ? ids.filter((v) => v !== String(id))
      : [String(id), ...ids];
    if (next.length > 60)
      return alert(
        "Remova um favorito antes de salvar outro. O limite é de 60 anúncios.",
      );
    try {
      localStorage.setItem(key, next.join(","));
      window.dispatchEvent(new Event(key));
    } catch {
      alert("Permita o armazenamento no navegador para usar os favoritos.");
    }
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remover dos favoritos" : "Salvar nos favoritos"}
      onClick={toggle}
      className="grid size-10 place-items-center rounded-full bg-white text-emerald-950 shadow-sm transition hover:bg-yellow-100 aria-pressed:text-rose-600"
    >
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
