import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Player from './Player';
import styles from './Layout.module.css';

export default function Layout() {
  return (
    <div className={styles.app}>
      <Sidebar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Player />
    </div>
  );
}
