import Malysz from "./Malysz";
import styles from "./WrappedLink.module.css";
import Link from "next/link";
import { convertNickToUrlSlug } from "@/app/dramaafera/_utils/gameUtils";
import { hasWrapped } from "./access";

export default async function WrappedLink({ name }: { name: string }) {
    const slug = convertNickToUrlSlug(name);
    try {
        if (!(await hasWrapped(slug))) return null;
    } catch (error) {
        console.error("Failed to check Wrapped availability", error);
        return null;
    }
    return (
        <Link
            href={`/dramaafera/user/${slug}/wrapped`}
            prefetch={false}
            className={styles.banner}
            aria-label={`Przejdź do Wrapped gracza ${name} – sezon 4`}
        >
            <span className={styles.face}><Malysz /></span>
            <span className={styles.bubble}>
                No siemano, {name}!<br />
                Mam tu na Ciebie trochę statystyk.
            </span>
            <span className={styles.action}>
                <span className={styles.season}>✦ Sezon 4 ✦</span>
                <span className={styles.button}>Przejdź do Wrapped <span aria-hidden>→</span></span>
            </span>
        </Link>
    );
}
