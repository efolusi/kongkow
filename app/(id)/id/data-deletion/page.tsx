import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("data-deletion", "id")

export default function DataDeletionPageId() {
  return <LegalDocument page="data-deletion" lang="id" />
}
