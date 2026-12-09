/** Fire-and-forget toast, shown by <Toast/> (the prototype's bottom bar). */
export function toast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("sss-toast", { detail: message }));
}
