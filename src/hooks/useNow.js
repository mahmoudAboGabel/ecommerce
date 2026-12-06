// hooks/useNow.js
"use client";
import { useEffect, useState } from "react";

export function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  return now; // null على السيرفر، Date في المتصفح
}