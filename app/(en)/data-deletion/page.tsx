import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("data-deletion", "en")

export default function DataDeletionPage() {
  return <LegalDocument page="data-deletion" lang="en" />
}
