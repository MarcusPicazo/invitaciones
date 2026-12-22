import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { DEMO_PIECES } from '@/collections/_contract/demo';
import { collectionHasPiece, collectionSlugs } from '@/collections/_contract/registry';

import { DemoPieceView, demoMetadata, resolveDemo } from '../../demo-piece';

type Props = PageProps<'/demo/[locale]/[slug]/[piece]'>;

export function generateStaticParams() {
  return collectionSlugs.flatMap((slug) =>
    DEMO_PIECES.filter((piece) => collectionHasPiece(slug, piece)).map((piece) => ({
      slug,
      piece,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return demoMetadata(resolveDemo(await params));
}

export default function DemoPiecePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <DemoPiece params={params} />
    </Suspense>
  );
}

async function DemoPiece({ params }: Pick<Props, 'params'>) {
  const target = resolveDemo(await params);
  if (!target) notFound();
  return <DemoPieceView target={target} />;
}
