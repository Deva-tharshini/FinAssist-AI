import { useSearchParams } from 'react-router-dom';
import { MODULE_PLACEHOLDERS } from '../data/mockWorkspace';
import { PlaceholderModulePage } from './PlaceholderModulePage';

export function ClientsPage() {
  const [searchParams] = useSearchParams();
  const isSearchIntent = searchParams.get('action') === 'search';

  return (
    <PlaceholderModulePage
      spec={MODULE_PLACEHOLDERS.clients}
      contextBanner={
        isSearchIntent
          ? 'You arrived from the “Find client” quick action. Client directory search will be enabled in Phase 2.'
          : null
      }
    />
  );
}
