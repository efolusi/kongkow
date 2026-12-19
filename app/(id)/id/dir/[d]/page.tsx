import { DIRECTIONS, DirectionPage, directionMetadata } from "@/components/features/directions/direction-page"

export const metadata = directionMetadata
export const dynamicParams = false

export function generateStaticParams() {
  return DIRECTIONS.map((d) => ({ d }))
}

export default async function Page({ params }: { params: Promise<{ d: string }> }) {
  const { d } = await params
  return <DirectionPage lang="id" d={d} />
}
