import { useSearchParams } from 'react-router-dom';
import { MODULE_PLACEHOLDERS } from '../data/mockWorkspace';
import { PlaceholderModulePage } from './PlaceholderModulePage';

export function FollowUpsPage() {
  const [searchParams] = useSearchParams();
  const isNewIntent = searchParams.get('action') === 'new';

  return (
    <PlaceholderModulePage
      spec={MODULE_PLACEHOLDERS.followUps}
      contextBanner={
        isNewIntent
          ? 'You arrived from the “Create follow-up” quick action. Task creation forms and backend persistence are scheduled for Phase 2.'
          : null
      }
    />
  );
}
