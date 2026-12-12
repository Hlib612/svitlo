import styles from "../styles/blc.module.scss"
import { useState } from 'react';


export type PowerStatus = 'available' | 'outage';

export interface QueueCardProps {
  queue: string;
  city: string;
  powerStatus: PowerStatus;
}

export default function BottomLeftCard({ queue, powerStatus }: QueueCardProps) {
    const [citySelected] = useState<string>(localStorage.getItem("queue") || '');
  return (
    <div className={styles.queue__card}>
      <div >
        <p className={styles.queue__text}>Ваша черга</p>
        <h2 className={styles.queue__queue}>{queue}</h2>
        <p className={styles.queue__city}>{citySelected}</p>
      </div>
      <div className={styles.queue__box}>
        <div className={styles.queue__led}></div> <span className={styles.queue__light}>Світло {powerStatus === 'available' ? 'є' : 'немає'}</span>
      </div>
    </div>
  );
}
