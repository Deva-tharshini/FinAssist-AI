import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  MessageSquareText,
  Pencil,
  Plus,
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
import { FollowUpDetailModal } from '../components/followUps/FollowUpDetailModal';
import { FollowUpDraftModal } from '../components/followUps/FollowUpDraftModal';
import { FollowUpFormModal } from '../components/followUps/FollowUpFormModal';
import { StatusBadge } from '../components/StatusBadge';
import { getProductById } from '../data/mockPartners';
import { useClients } from '../hooks/useClients';
import { useFollowUps } from '../hooks/useFollowUps';
import {
  evaluateTaskPriority,
  getPendingFollowUpTasks,
} from '../services/taskPriorityService';
import type {
  ClientFormInput,
  ClientGoal,
  GoalFormInput,
  RiskAssessmentResult,
} from '../types/clients';
import type { FollowUpFormInput, FollowUpTask } from '../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../types/followUps';

type DetailTab = 'overview' | 'investments' | 'insurance' | 'goals' | 'follow-ups';

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'investments', label: 'Investments' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'goals', label: 'Financial Goals' },
  { id: 'follow-ups', label: 'Follow-ups' },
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
  const {
    getTasksForClient,
    addTask,
    updateTask,
    completeTask,
    reopenTask,
    deleteTask,
  } = useFollowUps();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [goalModalState, setGoalModalState] = useState<{
    mode: 'add' | 'edit';
    goal?: ClientGoal;
  } | null>(null);
  const [followUpFormState, setFollowUpFormState] = useState<{
    mode: 'create' | 'edit';
    task?: FollowUpTask;
  } | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [draftTaskId, setDraftTaskId] = useState<string | null>(null);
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

  const allClientTasks = getTasksForClient(client.id);
  const pendingClientTasks = getPendingFollowUpTasks(allClientTasks);
  const completedClientTasks = allClientTasks.filter((t) => t.status === 'completed');

  const selectedTask = selectedTaskId
    ? allClientTasks.find((t) => t.id === selectedTaskId)
    : undefined;
  const draftTask = draftTaskId
    ? allClientTasks.find((t) => t.id === draftTaskId)
    : undefined;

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

  const handleSaveFollowUp = (input: FollowUpFormInput) => {
    if (followUpFormState?.mode === 'edit' && followUpFormState.task) {
      updateTask(followUpFormState.task.id, input, client.preferredLanguage);
      setFeedback('Follow-up updated across Dashboard and Follow-ups.');
    } else {
      const created = addTask(input, client.preferredLanguage);
      setFeedback(`Created follow-up "${created.title}" across Dashboard and Follow-ups.`);
    }
    setFollowUpFormState(null);
  };

  const handleAskAi = () => {
    navigate(`/assistant?clientId=${encodeURIComponent(client.id)}&newChat=1`);
  };

  const handleAskAiAboutTask = (task: FollowUpTask) => {
    const params = new URLSearchParams({
      clientId: task.clientId,
      newChat: '1',
    });
    if (task.productId) {
      params.set('productId', task.productId);
    }
    navigate(`/assistant?${params.toString()}`);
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
            onClick={() => {
              setFeedback(null);
              setFollowUpFormState({ mode: 'create' });
            }}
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
              {tab.id === 'follow-ups'
                ? `Follow-ups (${pendingClientTasks.length})`
                : tab.label}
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
            tasks={pendingClientTasks}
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
        {activeTab === 'follow-ups' && (
          <div className="detail-stack">
            <section className="card detail-card" aria-labelledby="client-pending-fu">
              <div className="detail-card__header">
                <div>
                  <h3 id="client-pending-fu" className="card__title">
                    Pending Follow-ups ({pendingClientTasks.length})
                  </h3>
                  <p className="card__subtitle">
                    Tasks linked exclusively to {client.name}.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus size={14} strokeWidth={2} aria-hidden="true" />}
                  onClick={() => {
                    setFeedback(null);
                    setFollowUpFormState({ mode: 'create' });
                  }}
                >
                  Create follow-up
                </Button>
              </div>

              {pendingClientTasks.length === 0 ? (
                <p className="empty-inline-note">No pending follow-ups for this client.</p>
              ) : (
                <ul className="item-list">
                  {pendingClientTasks.map((task) => {
                    const product = task.productId
                      ? getProductById(task.productId)
                      : undefined;
                    return (
                      <li key={task.id} className="item-row">
                        <div className="item-row__content">
                          <p className="item-row__title">{task.title}</p>
                          <p className="item-row__subtitle">
                            {FOLLOW_UP_CATEGORY_LABELS[task.category]}
                            {product ? ` · ${product.name}` : ''} ·{' '}
                            {task.computed.reason}
                          </p>
                        </div>
                        <div className="item-row__aside">
                          <span className="item-row__due tabular-nums">
                            {task.computed.dueLabel}
                          </span>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <StatusBadge
                              variant={task.computed.priority}
                              label={task.computed.label}
                            />
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedTaskId(task.id)}
                            >
                              Details
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="card detail-card" aria-labelledby="client-completed-fu">
              <div className="detail-card__header">
                <h3 id="client-completed-fu" className="card__title">
                  Completed Follow-ups ({completedClientTasks.length})
                </h3>
              </div>

              {completedClientTasks.length === 0 ? (
                <p className="empty-inline-note">No completed follow-ups yet.</p>
              ) : (
                <ul className="item-list">
                  {completedClientTasks.map((task) => {
                    const computed = evaluateTaskPriority({
                      dueDateIso: task.dueDateIso,
                      isCompleted: true,
                    });
                    return (
                      <li key={task.id} className="item-row">
                        <div className="item-row__content">
                          <p className="item-row__title">{task.title}</p>
                          <p className="item-row__subtitle">
                            {FOLLOW_UP_CATEGORY_LABELS[task.category]} · Due{' '}
                            {computed.dueLabel}
                          </p>
                        </div>
                        <div className="item-row__aside">
                          <StatusBadge variant="verified" label="Completed" />
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedTaskId(task.id)}
                          >
                            Details
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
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

      {followUpFormState && (
        <FollowUpFormModal
          mode={followUpFormState.mode}
          initialTask={followUpFormState.task}
          preselectedClientId={client.id}
          onSave={handleSaveFollowUp}
          onClose={() => setFollowUpFormState(null)}
        />
      )}

      {selectedTask && (
        <FollowUpDetailModal
          task={selectedTask}
          client={client}
          onClose={() => setSelectedTaskId(null)}
          onEdit={() => {
            setFollowUpFormState({ mode: 'edit', task: selectedTask });
            setSelectedTaskId(null);
          }}
          onComplete={(notes) => {
            completeTask(selectedTask.id, notes);
            setFeedback(`Marked "${selectedTask.title}" completed.`);
          }}
          onReopen={() => {
            reopenTask(selectedTask.id);
            setFeedback(`Reopened "${selectedTask.title}".`);
          }}
          onDelete={() => {
            deleteTask(selectedTask.id);
            setSelectedTaskId(null);
            setFeedback(`Deleted "${selectedTask.title}".`);
          }}
          onDraftMessage={() => {
            setDraftTaskId(selectedTask.id);
            setSelectedTaskId(null);
          }}
          onAskAi={() => handleAskAiAboutTask(selectedTask)}
        />
      )}

      {draftTask && (
        <FollowUpDraftModal
          task={draftTask}
          client={client}
          onClose={() => setDraftTaskId(null)}
        />
      )}
    </div>
  );
}
