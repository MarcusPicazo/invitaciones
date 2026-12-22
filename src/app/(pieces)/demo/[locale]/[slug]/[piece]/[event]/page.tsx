import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { DEMO_PIECES, demoEventVariants } from '@/collections/_contract/demo';
import {
  collectionHasPiece,
  collectionSlugs,
  getCollection,
} from '@/collections/_contract/registry';

import { DemoPieceView, demoMetadata, resolveDemo } from '../../../demo-piece';

/**
 * Demo de una pieza como otro tipo de evento que la colección admite, por
 * ejemplo `/demo/en/quince-vueltas/invitation/sweet16`. Se genera al compilar,
 * igual que la demo principal: la pieza llega ya pintada con ese tipo.
 */
type Props = PageProps<'/demo/[locale]/[slug]/[piece]/[event]'>;

export function generateStaticParams() {
  return collectionSlugs.flatMap((slug) =>
    demoEventVariants(getCollection(slug).manifest).flatMap((event) =>
      DEMO_PIECES.filter((piece) => collectionHasPiece(slug, piece)).map((piece) => ({
        slug,
        piece,
        event,
      })),
    ),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return demoMetadata(resolveDemo(await params));
}

export default function DemoEventPiecePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <DemoEventPiece params={params} />
    </Suspense>
  );
}

async function DemoEventPiece({ params }: Pick<Props, 'params'>) {
  const target = resolveDemo(await params);
  if (!target) notFound();
  return <DemoPieceView target={target} />;
}
