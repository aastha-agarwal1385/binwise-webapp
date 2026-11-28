import { BinWiseProvider } from "@/lib/binwise/store"
import { AppShell } from "@/components/binwise/app-shell"

export default function Home() {
  return (
    <BinWiseProvider>
      <AppShell />
    </BinWiseProvider>
  )
}
