import { useEffect, useState } from "react";
import { Info, X } from "lucide-react";
import { loadSettings, saveSettings, type AppSettings } from "../lib/settings";

type SettingsModalProps = {
  open: boolean;
  onClose: () => void;
  onSaved?: (settings: AppSettings) => void;
};

export function SettingsModal({ open, onClose, onSaved }: SettingsModalProps) {
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");

  // Reload the persisted values every time the modal opens so it always shows
  // the current settings (and discards any unsaved edits from a prior open).
  useEffect(() => {
    if (!open) return;
    const current = loadSettings();
    setBaseUrl(current.baseUrl);
    setApiKey(current.apiKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleSave() {
    const next: AppSettings = { baseUrl: baseUrl.trim(), apiKey: apiKey.trim() };
    saveSettings(next);
    onSaved?.(next);
    onClose();
  }

  return (
    <div className="settings-overlay" role="dialog" aria-modal="true" aria-label="Settings">
      <button className="settings-scrim" type="button" aria-label="Close settings" onClick={onClose} />
      <div className="settings-modal">
        <header className="settings-head">
          <div>
            <p className="eyebrow">connection</p>
            <h2>Settings</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </header>

        <div className="settings-field">
          <label htmlFor="settings-base-url">Base URL</label>
          <input
            id="settings-base-url"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="Leave empty for this host"
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
          />
          <p className="settings-hint">
            Point the chat at a leech you host elsewhere, e.g. http://my-box:8000. Empty uses this server.
          </p>
        </div>

        <div className="settings-field">
          <label htmlFor="settings-api-key">API key</label>
          <input
            id="settings-api-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder="Optional — leave empty if not needed"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
          <p className="settings-hint">Sent as an Authorization: Bearer header to the host above.</p>
        </div>

        <div className="settings-note">
          <Info size={15} />
          <span>Proxy selection (Tor / free list / custom) is chosen in the launcher (start.bat).</span>
        </div>

        <div className="settings-actions">
          <button className="utility-button ghost" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="utility-button" type="button" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
