import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("terms", "en")

export default function TermsPage() {
  return <LegalDocument page="terms" lang="en" />
}
