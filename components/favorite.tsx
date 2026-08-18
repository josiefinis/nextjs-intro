"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "favorite-list";
const DEFAULT_FAVORITES = "[]";

interface FavoriteProps {
  id: string;
}

export default function Favorite({ id }: FavoriteProps) {
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const favorites = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? DEFAULT_FAVORITES,
    );
    setIsLiked(favorites.includes(id));
  });

  function handleClick() {
    const favorites = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? DEFAULT_FAVORITES,
    );

    const updated = favorites.includes(id)
      ? favorites.toSpliced(favorites.indexOf(id), 1)
      : [...favorites, id];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setIsLiked(updated.includes(id));
  }

  return <button onClick={handleClick}>{isLiked ? "true" : "false"}</button>;
}
