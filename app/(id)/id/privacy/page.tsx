import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("privacy", "id")

export default function PrivacyPageId() {
  return <LegalDocument page="privacy" lang="id" />
}
