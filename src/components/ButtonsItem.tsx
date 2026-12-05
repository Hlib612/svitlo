import styles from "../styles/onboarding.module.scss"

interface ButtonsProps {
  btn: {
    label: string;
    selected: boolean;
  };
}

export default function ButtonsItem({btn}:ButtonsProps) {
return(
        <li>
  <button type="button" className={styles.btn}>{btn.label}</button>
    </li>
)
}