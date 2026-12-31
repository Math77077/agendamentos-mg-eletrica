import { useCallback, useEffect, useMemo, useState, useContext } from 'react'
import { io } from 'socket.io-client'
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api'
import { AuthContext } from '../contexts/AuthContext';
import AppHeader from '../components/AppHeader';
import AppSidebar from '../components/AppSidebar';

const APPOINTMENT_TIME_ZONE = 'America/Manaus';
const CURRENCY_FORMATTER = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const IMMUTABLE_SCHEDULE_STATUSES = ['cancelled', 'completed'];
const STATUS_LABELS = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  completed: 'Concluído',
};
const APPOINTMENT_SECTIONS = [
  { id: 'past', title: 'Concluídos e anteriores' },
  { id: 'current', title: 'Desta semana' },
  { id: 'upcoming', title: 'Próximos' },
];

const getDateKeyInTimeZone = (date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APPOINTMENT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const getWeekEndDateKey = (dateKey) => {
  const date = new Date(`${dateKey}T00:00:00Z`);
  const daysUntilSunday = date.getUTCDay() === 0 ? 0 : 7 - date.getUTCDay();
  date.setUTCDate(date.getUTCDate() + daysUntilSunday);
  return date.toISOString().slice(0, 10);
};

const getAppointmentSection = (appointment, todayKey, weekEndDateKey) => {
  const appointmentDate = getDateKeyInTimeZone(new Date(appointment.appointmentDate));
  if (appointment.status === 'completed' || appointmentDate < todayKey) {
    return 'past';
  }
  return appointmentDate <= weekEndDateKey ? 'current' : 'upcoming';
};

const normalizeSearchText = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

const getServiceTagVariant = (title = '') => {
  const normalizedTitle = String(title || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (normalizedTitle.includes('carregador')) return 'charger';
  if (normalizedTitle.includes('instalacao')) return 'installation';
  if (normalizedTitle.includes('visita tecnica')) return 'technical-visit';
  if (normalizedTitle.includes('limpeza')) return 'cleaning';
  if (normalizedTitle.includes('manutencao')) return 'maintenance';
  return 'default';
};

const mergeAppointmentUpdate = (appointment, update) => ({
  ...appointment,
  ...update,
  user: update.user && typeof update.user === 'object' ? update.user : appointment.user,
  service: update.service && typeof update.service === 'object' ? update.service : appointment.service,
});

const toDateTimeInputValue = (date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APPOINTMENT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

const formatAppointmentDateTime = (date) =>
  new Intl.DateTimeFormat('pt-BR', {
    timeZone: APPOINTMENT_TIME_ZONE,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(date));

export default function List() {
  const [appointments, setAppointments] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedSections, setExpandedSections] = useState({
    past: false,
    current: true,
    upcoming: false,
  });
  const [pendingScrollId, setPendingScrollId] = useState(null);
  const todayKey = getDateKeyInTimeZone(new Date());
  const weekEndDateKey = getWeekEndDateKey(todayKey);
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');
  const [loading, setLoading] = useState(true);
  const { logout } = useContext(AuthContext);
  const [editingId, setEditingId] = useState(null);
  const [confirmingAppointmentId, setConfirmingAppointmentId] = useState(null);
  const [confirmationManualPrice, setConfirmationManualPrice] = useState('');
  const [editForm, setEditForm] = useState({
    serviceId: '',
    name: '',
    phone: '',
    address: '',
    appointmentDate: '',
    notes: '',
    panelCount: '',
    manualPrice: '',
  });

  const handleStartEdit = useCallback((item) => {
    setEditingId(item._id);
    setEditForm({
      serviceId: item.service?._id || '',
      phone: item.phone || '',
      address: item.address || '',
      name: item.name || item.user?.name || '',
      appointmentDate: item.appointmentDate ? toDateTimeInputValue(new Date(item.appointmentDate)) : '',
      notes: item.notes || '',
      panelCount: item.panelCount?.toString() || '',
      manualPrice: item.manualPrice?.toString() || '',
    });
  }, []);

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const response = await api.get('/appointments');
        setAppointments(response.data);
      } catch (error) {
        console.error('Erro ao buscar agendamentos:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();

    async function fetchServices() {
      try {
        const response = await api.get('/services');
        setServices(response.data);
      } catch (error) {
        console.error('Erro ao buscar serviços:', error);
        setServicesError('Não foi possível carregar os serviços para edição.');
      } finally {
        setServicesLoading(false);
      }
    }

    fetchServices();

    const socket = io('http://localhost:5000');

    socket.on('appointment_created', (newAppointment) => {
      setAppointments((prev) => [newAppointment, ...prev]);
    });

    socket.on('appointment_updated', (updatedAppointment) => {
      setAppointments((prev) =>
        prev.map((item) => item._id === updatedAppointment._id
          ? mergeAppointmentUpdate(item, updatedAppointment)
          : item)
      );
    });

    return () => {
      socket.disconnect();
    }
  }, []);

  useEffect(() => {
    const appointmentId = searchParams.get('appointmentId');
    if (loading || !appointmentId) {
      return;
    }

    const appointment = appointments.find((item) => item._id === appointmentId);
    if (appointment) {
      if (appointment.status !== 'completed') {
        handleStartEdit(appointment);
      }
      setExpandedSections((current) => ({
        ...current,
        [getAppointmentSection(appointment, todayKey, weekEndDateKey)]: true,
      }));
      setPendingScrollId(appointmentId);
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('appointmentId');
    setSearchParams(nextParams, { replace: true });
  }, [appointments, handleStartEdit, loading, searchParams, setSearchParams, todayKey, weekEndDateKey]);

  useEffect(() => {
    if (!pendingScrollId) {
      return;
    }

    document
      .getElementById(`appointment-row-${pendingScrollId}`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    setPendingScrollId(null);
  }, [expandedSections, pendingScrollId]);

  const handleStatusChange = async (id, newStatus, manualPrice) => {
    const confirmationMessages = {
      cancelled: 'Tem certeza de que deseja cancelar este agendamento?',
      completed: 'Tem certeza de que deseja marcar este agendamento como concluído?',
    };
    if (confirmationMessages[newStatus] && !window.confirm(confirmationMessages[newStatus])) {
      return;
    }

    try {
      const response = await api.patch(`/appointments/${id}/status`, {
        status: newStatus,
        ...(manualPrice !== undefined ? { manualPrice } : {}),
      });

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === id ? mergeAppointmentUpdate(item, response.data) : item
        )
      );
      if (newStatus === 'completed') {
        setExpandedSections((current) => ({ ...current, past: true }));
      }
      setConfirmingAppointmentId(null);
      setConfirmationManualPrice('');
    } catch (error) {
      console.error('Erro ao atualizar status do agendamento:', error);
      alert(`Erro ao atualizar status: ${error.response?.data?.message || 'Falha na requisição'}`);
    }
  };

  const groupedAppointments = useMemo(() => {
    const groups = { past: [], current: [], upcoming: [] };
    const query = normalizeSearchText(searchText.trim());

    appointments.forEach((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return;
      }

      const searchableText = normalizeSearchText([
        item._id,
        item._id.slice(-5),
        item.name,
        item.user?.name,
        item.service?.title,
        item.phone,
        item.address,
      ].join(' '));
      if (query && !searchableText.includes(query)) {
        return;
      }

      groups[getAppointmentSection(item, todayKey, weekEndDateKey)].push(item);
    });

    groups.past.sort((first, second) =>
      new Date(second.appointmentDate) - new Date(first.appointmentDate)
    );

    return groups;
  }, [appointments, searchText, statusFilter, todayKey, weekEndDateKey]);
  const filteredAppointmentCount = APPOINTMENT_SECTIONS.reduce(
    (count, section) => count + groupedAppointments[section.id].length,
    0
  );
  const appointmentStats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter((item) => item.status === 'pending').length,
    confirmed: appointments.filter((item) => item.status === 'confirmed').length,
    completed: appointments.filter((item) => item.status === 'completed').length,
  }), [appointments]);

  if (loading) {
    return <p>Carregando agendamentos...</p>;
  }

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  // envia os dados atualizados para a API e atualiza a tela
  const handleSaveEdit = async (id) => {
    try {
      const response = await api.put(`/appointments/${id}`, {
        serviceId: editForm.serviceId,
        name: editForm.name.trim(),
        phone: editForm.phone.replace(/\D/g, ''),
        address: editForm.address.trim(),
        appointmentDate: editForm.appointmentDate,
        notes: editForm.notes.trim(),
        ...(editForm.panelCount !== '' ? { panelCount: Number(editForm.panelCount) } : {}),
        manualPrice: editForm.manualPrice === '' ? null : Number(editForm.manualPrice),
      });

      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? response.data : item))
      );
      setExpandedSections((current) => ({
        ...current,
        [getAppointmentSection(response.data, todayKey, weekEndDateKey)]: true,
      }));

      setEditingId(null);
    } catch (error) {
      console.error('Erro ao editar agendamento:', error);
      alert(error.response?.data?.message || 'Erro ao salvar alterações do agendamento.');
    }
  };

  return (
    <main className={`page-shell page-shell--with-sidebar${sidebarExpanded ? '' : ' page-shell--with-sidebar-collapsed'}`}>
      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((expanded) => !expanded)}
      >
        <Link className="admin-sidebar__link" to="/inicio">Início</Link>
        <a className="admin-sidebar__link" href="#appointments" aria-current="page">Agendamentos</a>
        <Link className="admin-sidebar__link" to="/">Calendário</Link>
        <Link className="admin-sidebar__link" to="/admin/configuracoes">Configurações</Link>
        <Link className="admin-sidebar__link" to="/admin/blog">Gerenciar blog</Link>
      </AppSidebar>

      <div className="admin-dashboard">
        <section id="overview" aria-label="Visão geral do painel">
          <AppHeader title="Painel de agendamentos">
            <button type="button" onClick={() => logout()}>Sair</button>
          </AppHeader>

          <p>Consulte, pesquise e organize os agendamentos por período e status.</p>

          <div className="appointment-stats" aria-label="Resumo de agendamentos">
            <article className="appointment-stat">
              <span>Total</span>
              <strong>{appointmentStats.total}</strong>
            </article>
            <article className="appointment-stat">
              <span>Pendentes</span>
              <strong>{appointmentStats.pending}</strong>
            </article>
            <article className="appointment-stat">
              <span>Confirmados</span>
              <strong>{appointmentStats.confirmed}</strong>
            </article>
            <article className="appointment-stat">
              <span>Concluídos</span>
              <strong>{appointmentStats.completed}</strong>
            </article>
          </div>
        </section>

        <section id="appointments" aria-label="Lista de agendamentos">
          <div className="appointment-toolbar" role="search" aria-label="Pesquisar e filtrar agendamentos">
        <label>
          Pesquisar
          <input
            type="search"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              if (event.target.value.trim()) {
                setExpandedSections({ past: true, current: true, upcoming: true });
              }
            }}
            placeholder="Nome, serviço, telefone, endereço ou ID"
          />
        </label>
        <label>
          Filtrar por status
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              if (event.target.value !== 'all') {
                setExpandedSections({ past: true, current: true, upcoming: true });
              }
            }}
          >
            <option value="all">Todos os status</option>
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <option key={status} value={status}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {appointments.length === 0 ? (
        <p>Nenhum agendamento encontrado.</p>
      ) : filteredAppointmentCount === 0 ? (
        <p>Nenhum agendamento corresponde à pesquisa e ao filtro selecionados.</p>
      ) : (
        APPOINTMENT_SECTIONS.map(({ id: sectionId, title }) => {
          const sectionAppointments = groupedAppointments[sectionId];

          return (
            <section className="appointment-section" key={sectionId}>
              <h2 className="appointment-section__heading">
                <button
                  className="appointment-section__toggle"
                  type="button"
                  aria-expanded={expandedSections[sectionId]}
                  onClick={() => setExpandedSections((current) => ({
                    ...current,
                    [sectionId]: !current[sectionId],
                  }))}
                >
                  <span>{title}</span>
                  <span className="appointment-section__count">{sectionAppointments.length}</span>
                  <span aria-hidden="true">{expandedSections[sectionId] ? '−' : '+'}</span>
                </button>
              </h2>

              {expandedSections[sectionId] && (
                sectionAppointments.length === 0 ? (
                  <p className="appointment-section__empty">Nenhum agendamento neste grupo.</p>
                ) : (
                  <ul aria-label={title} className="appointment-list">
                    {sectionAppointments.map((item) => {
            const scheduleIsImmutable = IMMUTABLE_SCHEDULE_STATUSES.includes(item.status);
            const appointmentIsCompleted = item.status === 'completed';
            const editingService = services.find((service) => service._id === editForm.serviceId)
              || (item.service?._id === editForm.serviceId ? item.service : null);

            return (
            <li id={`appointment-row-${item._id}`} key={item._id} style={{ marginBottom: '10px' }}>
              {editingId === item._id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveEdit(item._id);
                  }}
                >
                  <h2>Editando agendamento {item._id.slice(-5)}</h2>
                  {servicesError && <p role="alert">{servicesError}</p>}
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`service-${item._id}`}>Serviço desejado: </label>
                    <select
                      id={`service-${item._id}`}
                      value={editForm.serviceId}
                      onChange={(e) => setEditForm({ ...editForm, serviceId: e.target.value })}
                      required
                      disabled={servicesLoading || Boolean(servicesError)}
                      style={{ width: '100%', padding: '8px' }}
                    >
                      {!services.some((service) => service._id === editForm.serviceId) && item.service && (
                        <option value={item.service._id}>
                          {item.service.title} (serviço inativo)
                        </option>
                      )}
                      {services.map((service) => (
                        <option key={service._id} value={service._id}>
                          {service.title} - {service.price > 0 ? `R$ ${service.price}` : 'Preço sob avaliação'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`name-${item._id}`}>Nome: </label>
                    <input
                      id={`name-${item._id}`}
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`phone-${item._id}`}>Telefone: </label>
                    <input
                      id={`phone-${item._id}`}
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`address-${item._id}`}>Endereço: </label>
                    <input
                      id={`address-${item._id}`}
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      required
                    />
                  </div>
                  {editingService?.requiresPanelCount && (
                    <div style={{ marginTop: '8px' }}>
                      <label htmlFor={`panel-count-${item._id}`}>Número de placas: </label>
                      <input
                        id={`panel-count-${item._id}`}
                        type="number"
                        min="1"
                        step="1"
                        value={editForm.panelCount}
                        onChange={(e) => setEditForm({ ...editForm, panelCount: e.target.value })}
                        required
                      />
                    </div>
                  )}
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`manual-price-${item._id}`}>Valor manual (opcional): </label>
                    <input
                      id={`manual-price-${item._id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={editForm.manualPrice}
                      onChange={(e) => setEditForm({ ...editForm, manualPrice: e.target.value })}
                    />
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`notes-${item._id}`}>Observações: </label>
                    <textarea
                      id={`notes-${item._id}`}
                      value={editForm.notes}
                      maxLength="1000"
                      rows="3"
                      onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    />
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <label htmlFor={`appointment-date-${item._id}`}>Data/Hora: </label>
                    <input
                      id={`appointment-date-${item._id}`}
                      type="datetime-local"
                      value={editForm.appointmentDate}
                      onChange={(e) => setEditForm({ ...editForm, appointmentDate: e.target.value })}
                      disabled={scheduleIsImmutable}
                      required
                    />
                  </div>
                  {scheduleIsImmutable && (
                    <p role="status">
                      A data e o horário não podem ser alterados porque este agendamento está {item.status === 'cancelled' ? 'cancelado' : 'concluído'}.
                    </p>
                  )}
                  <div style={{ marginTop: '10px' }}>
                    <button
                      type="submit"
                      style={{ marginRight: '8px' }}
                      disabled={appointmentIsCompleted || servicesLoading || Boolean(servicesError)}
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={appointmentIsCompleted}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <article className="appointment-card" aria-labelledby={`appointment-${item._id}`}>
                  <div className="appointment-card__top">
                    <div className="appointment-card__meta">
                      <span className={`appointment-card__service-tag appointment-card__service-tag--${getServiceTagVariant(item.service?.title)}`}>
                        {item.service?.title || 'Serviço não informado'}
                      </span>
                      <span className="appointment-card__id">#{item._id.slice(-5).toUpperCase()}</span>
                    </div>
                    <span className={`status-badge status-badge--${item.status}`}>
                      {STATUS_LABELS[item.status] || item.status}
                    </span>
                  </div>

                  <h2 id={`appointment-${item._id}`} className="appointment-card__title">
                    <strong>{item.name || item.user?.name || 'Cliente não informado'}</strong>
                    {'  ·  '}{item.service?.title || 'Serviço não informado'}
                  </h2>

                  <div className="appointment-card__details">
                    <div className="appointment-card__detail">
                      <span className="appointment-card__detail-label">Data e hora</span>
                      <time className="appointment-card__detail-value" dateTime={item.appointmentDate}>
                        {formatAppointmentDateTime(item.appointmentDate)}
                      </time>
                    </div>
                    <div className="appointment-card__detail">
                      <span className="appointment-card__detail-label">Telefone</span>
                      <span className="appointment-card__detail-value">{item.phone || 'Não informado'}</span>
                    </div>
                    <div className="appointment-card__detail">
                      <span className="appointment-card__detail-label">Endereço</span>
                      <span className="appointment-card__detail-value">{item.address || 'Não informado'}</span>
                    </div>
                    {item.panelCount != null && (
                      <div className="appointment-card__detail">
                        <span className="appointment-card__detail-label">Número de placas</span>
                        <span className="appointment-card__detail-value">{item.panelCount}</span>
                      </div>
                    )}
                    {item.calculatedPrice != null && (
                      <div className="appointment-card__detail">
                        <span className="appointment-card__detail-label">Estimativa por placas</span>
                        <span className="appointment-card__detail-value">
                          {item.panelCount} × {CURRENCY_FORMATTER.format(item.pricePerPanel)} = {CURRENCY_FORMATTER.format(item.calculatedPrice)}
                        </span>
                      </div>
                    )}
                    {item.manualPrice != null && (
                      <div className="appointment-card__detail">
                        <span className="appointment-card__detail-label">Valor informado</span>
                        <span className="appointment-card__detail-value">{CURRENCY_FORMATTER.format(item.manualPrice)}</span>
                      </div>
                    )}
                    {item.notes && (
                      <div className="appointment-card__detail">
                        <span className="appointment-card__detail-label">Observações</span>
                        <span className="appointment-card__detail-value">{item.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="appointment-card__footer">
                    {item.createdAt && (
                      <p className="appointment-card__created">
                        Criado em: {formatAppointmentDateTime(item.createdAt)}
                      </p>
                    )}
                    <div
                      className="appointment-card__actions"
                      role="group"
                      aria-label={`Ações do agendamento ${item._id.slice(-5)}`}
                    >
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      disabled={appointmentIsCompleted || servicesLoading || Boolean(servicesError)}
                    >
                      Editar
                    </button>
                    <button
                      className="appointment-action--confirm"
                      type="button"
                      onClick={() => {
                        if (item.createdByAdmin) {
                          handleStatusChange(item._id, 'confirmed');
                        } else {
                          setConfirmingAppointmentId(item._id);
                          setConfirmationManualPrice(item.manualPrice?.toString() || '');
                        }
                      }}
                      disabled={appointmentIsCompleted || item.status === 'confirmed'}
                    >
                      Confirmar
                    </button>

                    <button
                      className="appointment-action--cancel"
                      type="button"
                      onClick={() => handleStatusChange(item._id, 'cancelled')}
                      disabled={appointmentIsCompleted || item.status === 'cancelled'}
                    >
                      Cancelar
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(item._id, 'completed')}
                      disabled={appointmentIsCompleted || item.status === 'cancelled'}
                    >
                      Marcar como concluído
                    </button>
                  </div>
                  </div>
                  {confirmingAppointmentId === item._id && (
                    <form
                      className="appointment-confirmation-quote"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const value = confirmationManualPrice.trim();
                        handleStatusChange(
                          item._id,
                          'confirmed',
                          value === '' ? undefined : Number(value)
                        );
                      }}
                    >
                      <label htmlFor={`confirmation-price-${item._id}`}>
                        Valor combinado (opcional)
                        <input
                          id={`confirmation-price-${item._id}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={confirmationManualPrice}
                          onChange={(event) => setConfirmationManualPrice(event.target.value)}
                        />
                      </label>
                      <button className="appointment-action--confirm" type="submit">Confirmar agendamento</button>
                      <button type="button" onClick={() => setConfirmingAppointmentId(null)}>Voltar</button>
                    </form>
                  )}
                </article>
              )}
            </li>
            );
                    })}
                  </ul>
                )
              )}
            </section>
          );
        })
      )}
        </section>
      </div>
    </main>
  );
}