import { useState } from 'react';
import ButtonsList from '@/components/ButtonsList';
import styles from '../styles/onboarding.module.scss';
import { useNavigate } from 'react-router-dom';

export default function ChangeQueue() {
  const [queueSelected, setQueue] = useState<string>('');
  const navigate = useNavigate();

  const continueQ = () => {
    navigate('/#tasks');
  };

    return(
        <div className={styles.back}>
 <p className={styles.city}>Оберіть свою чергу</p>
        <ButtonsList setQueue={setQueue} queueSelected={queueSelected} />

         <button className={styles.continue__btn} onClick={continueQ}>
            Продовжити
          </button>
        </div>
    )
}