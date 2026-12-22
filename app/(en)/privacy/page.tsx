import { LegalDocument } from "@/components/features/legal/legal-document"
import { legalMetadata } from "@/lib/legal/pages"

export const metadata = legalMetadata("privacy", "en")

export default function PrivacyPage() {
  return <LegalDocument page="privacy" lang="en" />
}
