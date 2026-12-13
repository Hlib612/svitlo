import styles from '../styles/onboarding.module.scss';
import type { Dispatch, SetStateAction } from 'react';
import { useState } from 'react';
interface ButtonsProps {
  setQueue: Dispatch<SetStateAction<string>>;
  queueSelected: string;
  btn: {
    label: string;
    selected: boolean;
  };
}

export default function ButtonsItem({ btn, setQueue, queueSelected }: ButtonsProps) {
  const [selected, setSelected] = useState<boolean>(false);
  const label = () => {
    setSelected(false)
    console.log('Label', btn.label);
    setQueue(btn.label);

    if (queueSelected === btn.label) {
      setSelected(true);
    }
  };


  return (
    <li>
      <button type="button" className={`${selected === true ? styles.btn__selected : styles.btn}`} onClick={() => label()}>
        {btn.label}
      </button>
    </li>
  );
}






