import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  MessageSquareText,
  Pencil,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import {
  ClientGoalsSection,
  ClientInsuranceSection,
  ClientInvestmentsSection,
  ClientOverviewSection,
} from '../components/clients/ClientDetailSections';
import { ClientFormModal } from '../components/clients/ClientFormModal';
import { GoalFormModal } from '../components/clients/GoalFormModal';
import { RiskAssessmentModal } from '../components/clients/RiskAssessmentModal';
import { RiskBadge } from '../components/clients/RiskBadge';
import { MOCK_DASHBOARD_DATA } from '../data/mockWorkspace';
import { useClients } from '../hooks/useClients';
import { getPendingTasksWithPriority } from '../services/taskPriorityService';
import type {
  ClientFormInput,
  ClientGoal,
  GoalFormInput,
  RiskAssessmentResult,
} from '../types/clients';

type DetailTab = 'overview' | 'investments' | 'insurance' | 'goals';

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'investments', label: 'Investments' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'goals', label: 'Financial Goals' },
];

export function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const {
    status,
    getClientById,
    updateClient,
    saveRiskAssessment,
    addClientGoal,
    updateClientGoal,
  } = useClients();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [goalModalState, setGoalModalState] = useState<{
    mode: 'add' | 'edit';
    goal?: ClientGoal;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const client = getClientById(clientId);

  if (status === 'loading') {
    return (
      <div className="clients-page" aria-busy="true">
        <div className="skeleton-block" style={{ height: 120 }} />
        <div className="skeleton-block" style={{ height: 300 }} />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="clients-page">
        <div className="state-panel">
          <h2 className="state-panel__title">Client profile not found</h2>
          <p className="state-panel__desc">
            The requested synthetic client ID was not found in the current session.
          </p>
          <Link to="/clients" className="btn btn--primary">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Back to Client Directory</span>
          </Link>
        </div>
      </div>
    );
  }

  const clientTasks = getPendingTasksWithPriority(
    MOCK_DASHBOARD_DATA.upcomingFollowUps.filter((item) => item.clientId === client.id),
  );

  const handleSaveEdit = (input: ClientFormInput) => {
    updateClient(client.id, input);
    setIsEditOpen(false);
    setFeedback(
      'Client details updated in memory for this session. Not permanently saved to a backend.',
    );
  };

  const handleSaveAssessment = (result: RiskAssessmentResult) => {
    saveRiskAssessment(client.id, result);
    setIsAssessmentOpen(false);
    setFeedback(
      `Prototype risk assessment saved in memory: ${result.classification} (Capacity: ${result.riskCapacity}, Tolerance: ${result.riskTolerance}).`,
    );
  };

  const handleSaveGoal = (input: GoalFormInput) => {
    if (goalModalState?.mode === 'edit' && goalModalState.goal) {
      updateClientGoal(client.id, goalModalState.goal.id, input);
      setFeedback('Financial goal updated in memory for this session.');
    } else {
      addClientGoal(client.id, input);
      setFeedback('New financial goal added in memory for this session.');
    }
    setGoalModalState(null);
  };

  const handleAskAi = () => {
    navigate(`/assistant?clientId=${encodeURIComponent(client.id)}&newChat=1`);
  };

  const handleCreateFollowUp = () => {
    navigate(`/follow-ups?action=new&clientId=${encodeURIComponent(client.id)}`);
  };

  return (
    <div className="clients-page">
      <div className="detail-breadcrumb">
        <Link to="/clients" className="card__action-link">
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>Back to Clients</span>
        </Link>
      </div>

      {/* Client Header */}
      <section className="card client-hero-card" aria-label="Client summary">
        <div className="client-hero-card__identity">
          <Avatar initials={client.initials} size="lg" label={client.name} />
          <div style={{ minWidth: 0 }}>
            <div className="client-hero-card__name-row">
              <h2 className="client-hero-card__name">{client.name}</h2>
              <RiskBadge profile={client.riskProfile} />
            </div>
            <p className="client-hero-card__meta tabular-nums">
              {client.id.toUpperCase()} · {client.occupation} · Prefers{' '}
              {client.preferredLanguage}
            </p>
          </div>
        </div>

        <div className="client-hero-card__actions">
          <Button
            variant="secondary"
            size="sm"
            icon={<ClipboardCheck size={14} strokeWidth={2} aria-hidden="true" />}
            onClick={() => {
              setFeedback(null);
              setIsAssessmentOpen(true);
            }}
          >
            {client.riskAssessment ? 'View Risk Assessment' : 'Assess Risk Profile'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Pencil size={14} strokeWidth={2} aria-hidden="true" />}
            onClick={() => {
              setFeedback(null);
              setIsEditOpen(true);
            }}
          >
            Edit client
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<CalendarPlus size={14} strokeWidth={2} aria-hidden="true" />}
            onClick={handleCreateFollowUp}
          >
            Create follow-up
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<MessageSquareText size={14} strokeWidth={2} aria-hidden="true" />}
            onClick={handleAskAi}
          >
            Ask AI about this client
          </Button>
        </div>
      </section>

      {feedback && (
        <p className="form-feedback form-feedback--success" role="status">
          <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
          <span>{feedback}</span>
        </p>
      )}

      {/* Accessible Section Tabs */}
      <div className="detail-tabs" role="tablist" aria-label="Client profile sections">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              className={`detail-tab ${isActive ? 'detail-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Section Panel */}
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        {activeTab === 'overview' && (
          <ClientOverviewSection
            client={client}
            tasks={clientTasks}
            onOpenAssessment={() => {
              setFeedback(null);
              setIsAssessmentOpen(true);
            }}
          />
        )}
        {activeTab === 'investments' && (
          <ClientInvestmentsSection client={client} />
        )}
        {activeTab === 'insurance' && (
          <ClientInsuranceSection client={client} />
        )}
        {activeTab === 'goals' && (
          <ClientGoalsSection
            client={client}
            onAddGoal={() => {
              setFeedback(null);
              setGoalModalState({ mode: 'add' });
            }}
            onEditGoal={(goal) => {
              setFeedback(null);
              setGoalModalState({ mode: 'edit', goal });
            }}
          />
        )}
      </div>

      {isEditOpen && (
        <ClientFormModal
          mode="edit"
          initialClient={client}
          onSave={handleSaveEdit}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {isAssessmentOpen && (
        <RiskAssessmentModal
          client={client}
          onSave={handleSaveAssessment}
          onClose={() => setIsAssessmentOpen(false)}
        />
      )}

      {goalModalState && (
        <GoalFormModal
          mode={goalModalState.mode}
          initialGoal={goalModalState.goal}
          onSave={handleSaveGoal}
          onClose={() => setGoalModalState(null)}
        />
      )}
    </div>
  );
}
