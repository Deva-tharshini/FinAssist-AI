import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Plus,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { FollowUpDetailModal } from '../components/followUps/FollowUpDetailModal';
import { FollowUpDraftModal } from '../components/followUps/FollowUpDraftModal';
import { FollowUpFormModal } from '../components/followUps/FollowUpFormModal';
import { EmptyState, ErrorState } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import { getProductById } from '../data/mockPartners';
import { useClients } from '../hooks/useClients';
import { useFollowUps } from '../hooks/useFollowUps';
import {
  computeFollowUpMetrics,
  evaluateTaskPriority,
} from '../services/taskPriorityService';
import type { PriorityLevel } from '../types/domain';
import type {
  FollowUpFormInput,
  FollowUpTask,
  FollowUpTaskCategory,
} from '../types/followUps';
import { FOLLOW_UP_CATEGORY_LABELS } from '../types/followUps';

type QuickView = 'all' | 'upcoming' | 'today' | 'overdue' | 'completed' | 'unscheduled';
type SortMode = 'due_asc' | 'due_desc' | 'priority';

const CATEGORY_ENTRIES = Object.entries(FOLLOW_UP_CATEGORY_LABELS) as Array<
  [FollowUpTaskCategory, string]
>;

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
  unscheduled: 3,
};

export function FollowUpsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { getClientById } = useClients();
  const {
    tasks,
    status,
    error,
    addTask,
    updateTask,
    completeTask,
    reopenTask,
    deleteTask,
    reloadTasks,
  } = useFollowUps();

  const [view, setView] = useState<QuickView>('all');
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<FollowUpTaskCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<SortMode>('priority');

  const [formState, setFormState] = useState<{
    mode: 'create' | 'edit';
    task?: FollowUpTask;
    preselectedClientId?: string;
  } | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [draftTaskId, setDraftTaskId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Handle deep-links: ?action=new&clientId=... or ?taskId=...
  useEffect(() => {
    const action = searchParams.get('action');
    const paramClientId = searchParams.get('clientId') ?? undefined;
    const paramTaskId = searchParams.get('taskId');

    if (action === 'new') {
      queueMicrotask(() => {
        setFormState({ mode: 'create', preselectedClientId: paramClientId });
      });
      setSearchParams({}, { replace: true });
    } else if (paramTaskId) {
      queueMicrotask(() => {
        setActiveTaskId(paramTaskId);
      });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const metrics = useMemo(() => computeFollowUpMetrics(tasks), [tasks]);

  const enrichedTasks = useMemo(
    () =>
      tasks.map((task) => ({
        task,
        client: getClientById(task.clientId),
        product: task.productId ? getProductById(task.productId) : undefined,
        computed: evaluateTaskPriority({
          dueDateIso: task.dueDateIso,
          isCritical: task.isCritical,
          criticalReason: task.criticalReason,
          isCompleted: task.status === 'completed',
        }),
      })),
    [tasks, getClientById],
  );

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = enrichedTasks.filter(({ task, client, computed }) => {
      if (view === 'upcoming' && (task.status === 'completed' || computed.isOverdue || computed.daysUntilDue === null || computed.daysUntilDue < 0)) {
        return false;
      }
      if (view === 'today' && (task.status === 'completed' || !computed.isDueToday)) {
        return false;
      }
      if (view === 'overdue' && (task.status === 'completed' || !computed.isOverdue)) {
        return false;
      }
      if (view === 'completed' && task.status !== 'completed') return false;
      if (view === 'unscheduled' && (task.status === 'completed' || computed.priority !== 'unscheduled')) {
        return false;
      }

      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (priorityFilter !== 'all') {
        if (task.status === 'completed') return false;
        if (computed.priority !== priorityFilter) return false;
      }

      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        (client?.name.toLowerCase().includes(q) ?? false) ||
        task.id.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'due_asc') {
        const dA = a.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
        const dB = b.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
        return dA - dB;
      }
      if (sortBy === 'due_desc') {
        const dA = a.computed.daysUntilDue ?? Number.NEGATIVE_INFINITY;
        const dB = b.computed.daysUntilDue ?? Number.NEGATIVE_INFINITY;
        return dB - dA;
      }
      // Pending before completed, then priority rank, then earliest due
      if (a.task.status !== b.task.status) {
        return a.task.status === 'pending' ? -1 : 1;
      }
      const pDiff =
        PRIORITY_RANK[a.computed.priority] - PRIORITY_RANK[b.computed.priority];
      if (pDiff !== 0) return pDiff;
      const dA = a.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
      const dB = b.computed.daysUntilDue ?? Number.POSITIVE_INFINITY;
      return dA - dB;
    });
  }, [enrichedTasks, view, query, statusFilter, categoryFilter, priorityFilter, sortBy]);

  const hasFilters =
    view !== 'all' ||
    query.trim() !== '' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    statusFilter !== 'all';

  const handleSaveForm = (input: FollowUpFormInput) => {
    const client = getClientById(input.clientId);
    const preferredLang = client?.preferredLanguage ?? 'English';

    if (formState?.mode === 'edit' && formState.task) {
      updateTask(formState.task.id, input, preferredLang);
      setFeedback('Follow-up updated in memory for this session.');
    } else {
      const created = addTask(input, preferredLang);
      setFeedback(`Created "${created.title}" in memory. Dashboard and client view updated.`);
    }
    setFormState(null);
  };

  const activeTask = activeTaskId
    ? tasks.find((t) => t.id === activeTaskId)
    : undefined;
  const activeTaskClient = activeTask
    ? getClientById(activeTask.clientId)
    : undefined;

  const draftTask = draftTaskId ? tasks.find((t) => t.id === draftTaskId) : undefined;
  const draftClient = draftTask ? getClientById(draftTask.clientId) : undefined;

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
    <div className="followups-page">
      <div className="page-intro">
        <div>
          <h2 className="page-intro__title">Follow-up Management</h2>
          <p className="page-intro__subtitle">
            Track pending tasks, renewals, and drafts synced with Dashboard and Client
            Management.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={16} strokeWidth={2} aria-hidden="true" />}
          onClick={() => {
            setFeedback(null);
            setFormState({ mode: 'create' });
          }}
        >
          New follow-up
        </Button>
      </div>

      {feedback && (
        <p className="form-feedback form-feedback--success" role="status">
          <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />
          <span>{feedback}</span>
        </p>
      )}

      {/* Dynamic Summary Metrics */}
      <div className="fu-metrics-row" role="list" aria-label="Follow-up summary metrics">
        <button
          type="button"
          className="card fu-metric-card"
          onClick={() => {
            setView('all');
            setStatusFilter('pending');
          }}
        >
          <span className="metric-card__label">Pending tasks</span>
          <span className="fu-metric-value tabular-nums">{metrics.pending}</span>
        </button>

        <button
          type="button"
          className="card fu-metric-card"
          onClick={() => {
            setView('today');
            setStatusFilter('all');
          }}
        >
          <span className="metric-card__label">Due today</span>
          <span className="fu-metric-value tabular-nums">{metrics.dueToday}</span>
        </button>

        <button
          type="button"
          className="card fu-metric-card"
          onClick={() => {
            setView('overdue');
            setStatusFilter('all');
          }}
        >
          <span className="metric-card__label">Overdue</span>
          <span className="fu-metric-value fu-metric-value--danger tabular-nums">
            {metrics.overdue}
          </span>
        </button>

        <button
          type="button"
          className="card fu-metric-card"
          onClick={() => {
            setView('completed');
            setStatusFilter('all');
          }}
        >
          <span className="metric-card__label">Completed</span>
          <span className="fu-metric-value fu-metric-value--teal tabular-nums">
            {metrics.completed}
          </span>
        </button>
      </div>

      {/* Quick View Tabs */}
      <div className="detail-tabs" role="tablist" aria-label="Follow-up views">
        {(
          [
            ['all', 'All tasks'],
            ['upcoming', 'Upcoming'],
            ['today', 'Due today'],
            ['overdue', 'Overdue'],
            ['completed', 'Completed'],
            ['unscheduled', `Unscheduled (${metrics.unscheduled})`],
          ] as Array<[QuickView, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`detail-tab ${view === key ? 'detail-tab--active' : ''}`}
            onClick={() => setView(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters Toolbar */}
      <section className="card directory-toolbar" aria-label="Filter follow-up tasks">
        <div className="search-input-wrap">
          <Search
            size={16}
            strokeWidth={1.85}
            className="search-input-wrap__icon"
            aria-hidden="true"
          />
          <label htmlFor="fu-search" className="sr-only">
            Search tasks by title or client name
          </label>
          <input
            id="fu-search"
            type="search"
            className="form-input search-input-wrap__input"
            placeholder="Search by task title or client…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="directory-toolbar__controls">
          <select
            aria-label="Filter by priority"
            className="form-input toolbar-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | 'all')}
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="unscheduled">Unscheduled</option>
          </select>

          <select
            aria-label="Filter by category"
            className="form-input toolbar-select"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as FollowUpTaskCategory | 'all')
            }
          >
            <option value="all">All categories</option>
            {CATEGORY_ENTRIES.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="form-input toolbar-select"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'pending' | 'completed')
            }
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>

          <select
            aria-label="Sort tasks"
            className="form-input toolbar-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
          >
            <option value="priority">Sort: Priority</option>
            <option value="due_asc">Sort: Due soonest</option>
            <option value="due_desc">Sort: Due latest</option>
          </select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setView('all');
                setQuery('');
                setPriorityFilter('all');
                setCategoryFilter('all');
                setStatusFilter('all');
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </section>

      {/* States */}
      {status === 'loading' && (
        <div className="card directory-loading" aria-busy="true">
          <div className="skeleton-block" style={{ height: 48 }} />
          <div className="skeleton-block" style={{ height: 54 }} />
          <div className="skeleton-block" style={{ height: 54 }} />
        </div>
      )}

      {status === 'error' && (
        <ErrorState
          message={error ?? 'Could not load synthetic follow-up tasks.'}
          onRetry={reloadTasks}
        />
      )}

      {status === 'success' && filteredTasks.length === 0 && (
        <EmptyState
          title="No matching follow-up tasks"
          description={
            hasFilters
              ? 'Try clearing your filters or search query to view all tasks.'
              : 'Create a follow-up task to track renewals, reviews, and documentation.'
          }
          actionLabel={hasFilters ? 'Clear filters' : 'New follow-up'}
          onAction={() => {
            if (hasFilters) {
              setView('all');
              setQuery('');
              setPriorityFilter('all');
              setCategoryFilter('all');
              setStatusFilter('all');
            } else {
              setFormState({ mode: 'create' });
            }
          }}
        />
      )}

      {/* Task Table + Mobile List */}
      {status === 'success' && filteredTasks.length > 0 && (
        <section className="card directory-card" aria-label="Follow-up tasks list">
          <div className="directory-card__meta">
            <span className="tabular-nums">
              Showing {filteredTasks.length} of {tasks.length} synthetic follow-ups
            </span>
            <span>In-memory demo state</span>
          </div>

          <div className="directory-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Client</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Due Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map(({ task, client, product, computed }) => (
                  <tr key={task.id}>
                    <td>
                      <p className="data-table__primary">{task.title}</p>
                      <p className="data-table__muted">
                        {task.status === 'completed'
                          ? 'Completed'
                          : computed.reason}
                      </p>
                    </td>
                    <td>{client?.name ?? task.clientId.toUpperCase()}</td>
                    <td className="data-table__muted">
                      {product ? product.name : '—'}
                    </td>
                    <td>{FOLLOW_UP_CATEGORY_LABELS[task.category]}</td>
                    <td className="tabular-nums">{computed.dueLabel}</td>
                    <td>
                      {task.status === 'completed' ? (
                        <span className="data-table__muted">—</span>
                      ) : (
                        <StatusBadge variant={computed.priority} label={computed.label} />
                      )}
                    </td>
                    <td>
                      <StatusBadge
                        variant={task.status === 'completed' ? 'verified' : 'neutral'}
                        label={task.status === 'completed' ? 'Completed' : 'Pending'}
                      />
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="card__action-link"
                        style={{ border: 'none', background: 'transparent' }}
                        onClick={() => setActiveTaskId(task.id)}
                        aria-label={`View details for ${task.title}`}
                      >
                        <span>Details</span>
                        <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="directory-mobile-list">
            {filteredTasks.map(({ task, client, product, computed }) => (
              <li key={task.id} className="directory-mobile-card">
                <div className="directory-mobile-card__top">
                  <div style={{ minWidth: 0 }}>
                    <p className="directory-client-name" style={{ whiteSpace: 'normal' }}>
                      {task.title}
                    </p>
                    <p className="directory-mobile-id">
                      {client?.name ?? task.clientId.toUpperCase()} ·{' '}
                      {FOLLOW_UP_CATEGORY_LABELS[task.category]}
                    </p>
                  </div>
                  <StatusBadge
                    variant={task.status === 'completed' ? 'verified' : computed.priority}
                    label={task.status === 'completed' ? 'Completed' : computed.label}
                  />
                </div>
                <div className="directory-mobile-card__metrics tabular-nums">
                  <div>
                    <span className="directory-mobile-label">Due</span>
                    <span className="directory-mobile-val">{computed.dueLabel}</span>
                  </div>
                  <div>
                    <span className="directory-mobile-label">Product</span>
                    <span className="directory-mobile-val">
                      {product ? product.name.split(' ').slice(0, 2).join(' ') : 'None'}
                    </span>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="directory-mobile-cta"
                  icon={<CalendarClock size={13} strokeWidth={2} aria-hidden="true" />}
                  onClick={() => setActiveTaskId(task.id)}
                >
                  View task details
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Modals */}
      {formState && (
        <FollowUpFormModal
          mode={formState.mode}
          initialTask={formState.task}
          preselectedClientId={formState.preselectedClientId}
          onSave={handleSaveForm}
          onClose={() => setFormState(null)}
        />
      )}

      {activeTask && (
        <FollowUpDetailModal
          task={activeTask}
          client={activeTaskClient}
          onClose={() => setActiveTaskId(null)}
          onEdit={() => {
            setFormState({ mode: 'edit', task: activeTask });
            setActiveTaskId(null);
          }}
          onComplete={(notes) => {
            completeTask(activeTask.id, notes);
            setFeedback(`Marked "${activeTask.title}" completed.`);
          }}
          onReopen={() => {
            reopenTask(activeTask.id);
            setFeedback(`Reopened "${activeTask.title}".`);
          }}
          onDelete={() => {
            deleteTask(activeTask.id);
            setActiveTaskId(null);
            setFeedback(`Deleted "${activeTask.title}" from this demo session.`);
          }}
          onDraftMessage={() => {
            setDraftTaskId(activeTask.id);
            setActiveTaskId(null);
          }}
          onAskAi={() => handleAskAiAboutTask(activeTask)}
        />
      )}

      {draftTask && draftClient && (
        <FollowUpDraftModal
          task={draftTask}
          client={draftClient}
          onClose={() => setDraftTaskId(null)}
        />
      )}
    </div>
  );
}
