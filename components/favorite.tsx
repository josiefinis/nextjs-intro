"use client";
import { useState } from "react";

const STORAGE_KEY = "favorite-list";
const DEFAULT_FAVORITES = "[]";

interface FavoriteProps {
  id: string;
}

export default function Favorite({ id }: FavoriteProps) {
  // Lazy state initialiser
  const [favorites, setFavorites] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_FAVORITES;
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? DEFAULT_FAVORITES);
  });

  function handleClick() {
    const updated = favorites.includes(id)
      ? favorites.toSpliced(favorites.indexOf(id), 1)
      : [...favorites, id];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setFavorites(updated);
  }

  return (
    <button onClick={handleClick}>
      {favorites.includes(id) ? "true" : "false"}
    </button>
  );
}

// With help from https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#syncing-with-react-state
