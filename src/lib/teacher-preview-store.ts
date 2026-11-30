"use client";

import { useSyncExternalStore } from "react";
import { initialTeacherData, restoreTeacherData, type TeacherData } from "./teacher-model";

const STORAGE_KEY = "sis.teacher-preview.v1";
type Snapshot = { data: TeacherData; warning: string };
let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): Snapshot {
  if (snapshot) return snapshot;
  let data = initialTeacherData(), warning = "";
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { data = restoreTeacherData(saved); }
      catch { warning = "Saved preview data could not be read. The sample data has been restored."; }
    }
  } catch {
    warning = "Browser storage is unavailable. Changes will be lost when you refresh.";
  }
  snapshot = { data, warning };
  return snapshot;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function getServerSnapshot() { return null; }

export function useTeacherPreview() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Replace this preview store with authenticated backend requests during integration.
// This store only holds fictional course/grade data, never login credentials.
export function updateTeacherPreview(update: (data: TeacherData) => TeacherData) {
  const data = update(getSnapshot().data);
  let warning = "";
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch { warning = "Changes are available for now, but could not be saved in this tab. They may be lost on refresh."; }
  snapshot = { data, warning };
  listeners.forEach(listener => listener());
}

export function resetTeacherPreview() {
  updateTeacherPreview(() => initialTeacherData());
}
