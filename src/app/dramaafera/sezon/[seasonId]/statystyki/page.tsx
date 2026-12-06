import type { Metadata } from 'next';
import StatisticsContent from '@/app/dramaafera/statystyki/StatisticsContent';
import { buildSeasonUrl } from '@/app/dramaafera/_utils/seasonHelpers';
import { parseAndValidateSeasonId } from '@/app/dramaafera/sezon/_utils/parseSeasonId';

interface PageProps {
    params: Promise<{ seasonId: string }>;
}

export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { seasonId } = await params;
    return {
        title: 'Statystyki | Dramaafera',
        alternates: { canonical: buildSeasonUrl('/statystyki', parseAndValidateSeasonId(seasonId)) },
    };
}

export default async function SeasonStatisticsPage({ params }: PageProps) {
    const { seasonId } = await params;
    return <StatisticsContent seasonId={parseAndValidateSeasonId(seasonId)} />;
}
