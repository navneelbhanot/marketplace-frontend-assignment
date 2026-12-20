import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="container main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">Marketplace demo storefront. Data resets when the API restarts.</div>
      </footer>
    </div>
  );
}
