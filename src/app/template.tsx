import s from "@/components/frame.module.css";

export default function Template({ children }: { children: React.ReactNode }) {
  return <>{children}<div className={s.turn} aria-hidden="true"><i /><i /><i /><i /></div></>;
}
