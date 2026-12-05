import ButtonsList from '@/components/ButtonsList';
import styles from "../styles/onboarding.module.scss"
import { useNavigate } from 'react-router-dom';
import img from '../assets/zap.svg';

export default function Onboarding() {
const navigate = useNavigate();
  const back = () => {navigate("/#tasks");};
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
      <input type="text" placeholder="Місто"  className={styles.input}/>
      <p className={styles.city}>Оберіть свою чергу</p>
      <ButtonsList />
      <button className={styles.continue__btn} onClick={back}>Продовжити</button>
    </div>
  );
}
