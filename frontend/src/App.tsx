import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ClientsProvider } from './hooks/useClients';
import { FollowUpsProvider } from './hooks/useFollowUps';
import { SafetyRecordsProvider } from './hooks/useSafetyRecords';
import { WorkspaceProvider } from './hooks/useWorkspace';
import { AppShell } from './layouts/AppShell';
import { AssistantPage } from './pages/AssistantPage';
import { ClientDetailPage } from './pages/ClientDetailPage';
import { ClientsPage } from './pages/ClientsPage';
import { DashboardPage } from './pages/DashboardPage';
import { FollowUpsPage } from './pages/FollowUpsPage';
import { InstitutionDetailPage } from './pages/InstitutionDetailPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { PartnersProductsPage } from './pages/PartnersProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SafetyCenterPage } from './pages/SafetyCenterPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <WorkspaceProvider>
      <ClientsProvider>
        <FollowUpsProvider>
          <SafetyRecordsProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/assistant" element={<AssistantPage />} />
                  <Route path="/clients" element={<ClientsPage />} />
                  <Route path="/clients/:clientId" element={<ClientDetailPage />} />
                  <Route path="/partners" element={<PartnersProductsPage />} />
                  <Route path="/partners/:institutionId" element={<InstitutionDetailPage />} />
                  <Route path="/products/:productId" element={<ProductDetailPage />} />
                  <Route path="/follow-ups" element={<FollowUpsPage />} />
                  <Route path="/safety" element={<SafetyCenterPage />} />
                  <Route path="/knowledge" element={<KnowledgePage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </SafetyRecordsProvider>
        </FollowUpsProvider>
      </ClientsProvider>
    </WorkspaceProvider>
  );
}

export default App;
