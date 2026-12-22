import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("terms", "id")

export default function TermsPageId() {
  return <LegalDocument page="terms" lang="id" />
}
