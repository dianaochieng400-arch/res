"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };

export function InstallAppButton() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    setIsIOS(/iphone|ipad|ipod/i.test(ua) && !("standalone" in window.navigator && (window.navigator as Navigator & {standalone?: boolean}).standalone));
    const onPrompt = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); setIosHelp(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  async function install() {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setInstallEvent(null);
    } else if (isIOS) {
      setIosHelp(true);
    } else {
      setIosHelp(true);
    }
  }

  if (installed) return <span className="muted hidden sm:inline text-xs">App installed</span>;
  return <div className="relative">
    <button type="button" onClick={install} className="btn btn-ghost !px-2.5 !py-2 text-xs" aria-label="Install OmniAI app"><Download size={15}/><span className="hidden sm:inline">Install app</span></button>
    {iosHelp && <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border p-4 shadow-2xl" style={{background:"var(--panel)",borderColor:"var(--line)"}} role="dialog" aria-label="Install OmniAI instructions">
      <button className="absolute right-3 top-3 muted" onClick={()=>setIosHelp(false)} aria-label="Close"><X size={15}/></button>
      <div className="font-semibold text-sm pr-5">Install OmniAI</div>
      {isIOS ? <p className="muted text-xs leading-5 mt-2">In Safari, tap the <strong>Share</strong> button, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</p> : <p className="muted text-xs leading-5 mt-2">Open this site in Chrome, Edge, or another supported browser. Use the browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>. On some browsers, installation is available from the address bar.</p>}
    </div>}
  </div>;
}
