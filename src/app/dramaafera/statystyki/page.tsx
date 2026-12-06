import type { Metadata } from 'next';
import StatisticsContent from './StatisticsContent';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';

export const metadata: Metadata = {
    title: 'Statystyki | Dramaafera',
};

export default async function StatystykiPage() {
    return <StatisticsContent seasonId={CURRENT_SEASON} />;
}
