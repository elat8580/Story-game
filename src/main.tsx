import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';
import { setStorageAdapter, type StorageAdapter } from './persistence/db';

// Native shells (Electron for Steam, a Capacitor plugin bridge on mobile) provide file-backed storage.
const native = (window as unknown as { nativeStorage?: StorageAdapter }).nativeStorage;
if (native) setStorageAdapter(native);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
