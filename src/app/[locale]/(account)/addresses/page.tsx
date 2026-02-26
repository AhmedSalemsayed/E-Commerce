import { requireAuth } from "@/lib/supabase/server";
import { getUserAddresses } from "@/actions/addresses";
import { AddressesClient } from "@/components/account/AddressesClient";

interface AddressesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AddressesPage({ params }: AddressesPageProps) {
  const { locale } = await params;
  await requireAuth(locale);

  const addresses = await getUserAddresses(locale).catch(() => []);

  return (
    <AddressesClient locale={locale} initialAddresses={addresses as any} />
  );
}
