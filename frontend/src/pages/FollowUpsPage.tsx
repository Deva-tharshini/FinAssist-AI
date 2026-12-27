import { useSearchParams } from 'react-router-dom';
import { MODULE_PLACEHOLDERS } from '../data/mockWorkspace';
import { useClients } from '../hooks/useClients';
import { PlaceholderModulePage } from './PlaceholderModulePage';

export function FollowUpsPage() {
  const [searchParams] = useSearchParams();
  const { getClientById } = useClients();

  const isNewIntent = searchParams.get('action') === 'new';
  const clientId = searchParams.get('clientId') ?? undefined;
  const targetClient = getClientById(clientId);

  let contextBanner: string | null = null;
  if (isNewIntent && targetClient) {
    contextBanner = `Follow-up context prepared for ${targetClient.name} (${targetClient.id.toUpperCase()} · ${targetClient.riskProfile} risk · ${targetClient.preferredLanguage}). The Follow-up Management module is not implemented yet, so no task has been created or saved.`;
  } else if (isNewIntent && clientId) {
    contextBanner = `Follow-up context received for client ID ${clientId.toUpperCase()}. The Follow-up Management module is not implemented yet, so no task has been created or saved.`;
  } else if (isNewIntent) {
    contextBanner =
      'You arrived from the “Create follow-up” quick action. Task creation forms and backend persistence are not implemented yet.';
  }

  return (
    <PlaceholderModulePage
      spec={MODULE_PLACEHOLDERS.followUps}
      contextBanner={contextBanner}
    />
  );
}
