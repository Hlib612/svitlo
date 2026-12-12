import ButtonsList from '@/components/ButtonsList';
import styles from '../styles/onboarding.module.scss';
import { useNavigate } from 'react-router-dom';
import img from '../assets/zap.svg';
import { useState } from 'react';

export default function Onboarding() {
  const [citySelected, setCity] = useState<string>(localStorage.getItem("queue") || '');
  const [queueSelected, setQueue] = useState<string>('');
  const navigate = useNavigate();

  const back = () => {
    navigate('/#tasks');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (citySelected === '' || queueSelected === '') return;
    localStorage.setItem('queue', queueSelected);
    
    back();
  };

  return (
    <div>
      <div>
        <img src={img} alt="zap" />
      </div>

      <h1 className={styles.onb__title}>
        Світло
        <span>під контролем</span>
      </h1>
      <p className={styles.onb__par}>
        Плануй день під графік відключень. Справи, що потребують світла, — автоматично у потрібні
        вікна.
      </p>
      <p className={styles.city}>Місто</p>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Місто"
          name="Місто"
          value={citySelected}
          className={styles.input}
          onChange={(e) => setCity(e.target.value)}
        />
        <p className={styles.city}>Оберіть свою чергу</p>
        <ButtonsList setQueue={setQueue} queueSelected={queueSelected} />

        <div className={styles.btn__container}>
          <button className={styles.continue__btn} type="submit">
            Продовжити
          </button>
          <button className={styles.skip__btn} onClick={back}>
            Пропустити
          </button>
        </div>
      </form>
    </div>
  );
}
