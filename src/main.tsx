import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { httpAdmin } from './features/camera-admin/http-admin';
import { httpCameraReader } from './features/camera-viewer/http-camera-reader';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><App cameraReader={httpCameraReader} admin={httpAdmin} /></StrictMode>,
);
