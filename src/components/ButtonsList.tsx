import { useState } from 'react';
import styles from '../styles/onboarding.module.scss';
import type { Dispatch, SetStateAction } from 'react';
import ButtonsItem from './ButtonsItem';

interface IProps {
    setQueue: Dispatch<SetStateAction<string>>;
    queueSelected: string;
}

interface SelectableOption {
  label: string;
  selected: boolean;
}

export default function ButtonsList({setQueue, queueSelected}: IProps) {
  const [btns] = useState<SelectableOption[]>([
    { label: '1.1', selected: false },
    { label: '1.2', selected: false },
    { label: '2.1', selected: false },
    { label: '2.2', selected: false },
    { label: '3.1', selected: false },
    { label: '3.2', selected: true },
    { label: '4.1', selected: false },
    { label: '4.2', selected: false },
    { label: '5.1', selected: false },
    { label: '5.2', selected: false },
    { label: '6.1', selected: false },
    { label: '6.2', selected: false },
  ]);

  return (
    <ul className={styles.list}>
      {btns.map((btn) => (
        <ButtonsItem btn={btn} setQueue={setQueue} queueSelected={queueSelected}/>
      ))}
    </ul>
  );
}
