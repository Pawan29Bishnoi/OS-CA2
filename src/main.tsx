import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

console.log('[OS PROJECT CA2] main loaded');

try {
	const rootEl = document.getElementById("root");
	if (!rootEl) {
		throw new Error('Root element with id "root" not found');
	}
	createRoot(rootEl).render(<App />);
} catch (err) {
	// Log runtime errors so they appear in the browser console
	// and avoid silent white screen
	// eslint-disable-next-line no-console
	console.error('[OS PROJECT CA2] render failed', err);
	// also show a visible error message in the page
	const pre = document.createElement('pre');
	pre.style.color = 'red';
	pre.style.padding = '1rem';
	pre.textContent = 'App failed to render: ' + (err && (err as Error).message ? (err as Error).message : String(err));
	document.body.appendChild(pre);
}
