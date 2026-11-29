import { BinWiseProvider } from "@/lib/binwise/store"
import { AppShell } from "@/components/binwise/app-shell"
import { getAccount } from "@/lib/auth/account"

export default async function Home() {
  const account = await getAccount()
  return (
    <BinWiseProvider>
      <AppShell account={account} />
    </BinWiseProvider>
  )
}
