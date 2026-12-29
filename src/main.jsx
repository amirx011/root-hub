import { createRoot } from 'react-dom/client';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/apps.css';
import './styles/releases.css';
import './styles/search.css';
import './styles/notifications.css';
import './styles/dialog.css';
import './styles/about.css';
import './styles/footer.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
