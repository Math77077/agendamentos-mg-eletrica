import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import AppHeader from '../components/AppHeader';
import AppSidebar from '../components/AppSidebar';
import { api } from '../services/api';

const EMPTY_SERVICE = {
  title: '',
  description: '',
  durationMinutes: '60',
  price: '0',
  isActive: true,
  requiresPanelCount: false,
  panelPricingEnabled: false,
  panelRates: { upTo20: '25', from21To30: '22', above30: '20' },
};

const EMPTY_BLOCK = { date: '', reason: '', serviceId: '' };

const toServiceForm = (service) => ({
  title: service.title || '',
  description: service.description || '',
  durationMinutes: String(service.durationMinutes || 60),
  price: String(service.price ?? 0),
  isActive: service.isActive !== false,
  requiresPanelCount: Boolean(service.requiresPanelCount),
  panelPricingEnabled: Boolean(service.panelPricingEnabled),
  panelRates: {
    upTo20: String(service.panelRates?.upTo20 ?? 25),
    from21To30: String(service.panelRates?.from21To30 ?? 22),
    above30: String(service.panelRates?.above30 ?? 20),
  },
});

export default function AdminSettings() {
  const { logout } = useContext(AuthContext);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [services, setServices] = useState([]);
  const [calendarBlocks, setCalendarBlocks] = useState([]);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [blockForm, setBlockForm] = useState(EMPTY_BLOCK);
  const [editingBlockId, setEditingBlockId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const [serviceResponse, blockResponse] = await Promise.all([
        api.get('/services/admin/all'),
        api.get('/calendar-blocks'),
      ]);
      setServices(serviceResponse.data);
      setCalendarBlocks(blockResponse.data);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível carregar as configurações.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const clearMessages = () => {
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleServiceSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setSaving(true);
    const payload = {
      title: serviceForm.title.trim(),
      description: serviceForm.description.trim(),
      durationMinutes: Number(serviceForm.durationMinutes),
      price: Number(serviceForm.price),
      isActive: serviceForm.isActive,
      requiresPanelCount: serviceForm.requiresPanelCount || serviceForm.panelPricingEnabled,
      panelPricingEnabled: serviceForm.panelPricingEnabled,
      ...(serviceForm.panelPricingEnabled
        ? {
          panelRates: {
            upTo20: Number(serviceForm.panelRates.upTo20),
            from21To30: Number(serviceForm.panelRates.from21To30),
            above30: Number(serviceForm.panelRates.above30),
          },
        }
        : {}),
    };

    try {
      if (editingServiceId) {
        await api.put(`/services/${editingServiceId}`, payload);
        setSuccessMessage('Serviço atualizado.');
      } else {
        await api.post('/services', payload);
        setSuccessMessage('Serviço adicionado.');
      }
      setEditingServiceId(null);
      setServiceForm(EMPTY_SERVICE);
      await loadSettings();
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível salvar o serviço.');
    } finally {
      setSaving(false);
    }
  };

  const handleServiceStatus = async (service) => {
    clearMessages();
    try {
      await api.put(`/services/${service._id}`, {
        ...toServiceForm(service),
        durationMinutes: service.durationMinutes,
        price: service.price,
        isActive: !service.isActive,
        ...(service.panelPricingEnabled
          ? { panelRates: service.panelRates || { upTo20: 25, from21To30: 22, above30: 20 } }
          : {}),
      });
      setSuccessMessage(service.isActive ? 'Serviço desativado.' : 'Serviço ativado.');
      await loadSettings();
    } catch (error) {
      console.error('Erro ao alterar situação do serviço:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível alterar a situação do serviço.');
    }
  };

  const handleBlockSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setSaving(true);
    try {
      const payload = {
        ...blockForm,
        date: blockForm.date,
        reason: blockForm.reason.trim(),
      };
      if (editingBlockId) {
        await api.put(`/calendar-blocks/${editingBlockId}`, payload);
        setSuccessMessage('Dia indisponível atualizado.');
      } else {
        await api.post('/calendar-blocks', payload);
        setSuccessMessage('Dia indisponível adicionado.');
      }
      setEditingBlockId(null);
      setBlockForm(EMPTY_BLOCK);
      await loadSettings();
    } catch (error) {
      console.error('Erro ao salvar dia indisponível:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível salvar o dia indisponível.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlock = async (block) => {
    if (!window.confirm(`Remover o bloqueio "${block.reason}"?`)) {
      return;
    }
    clearMessages();
    try {
      await api.delete(`/calendar-blocks/${block._id}`);
      setCalendarBlocks((current) => current.filter((entry) => entry._id !== block._id));
      setSuccessMessage('Dia indisponível removido.');
    } catch (error) {
      console.error('Erro ao remover dia indisponível:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível remover o dia indisponível.');
    }
  };

  const serviceNameForBlock = (block) => block.service?.title || 'Todos os serviços';

  return (
    <main className={`page-shell page-shell--with-sidebar${sidebarExpanded ? '' : ' page-shell--with-sidebar-collapsed'}`}>
      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((expanded) => !expanded)}
      >
        <Link className="admin-sidebar__link" to="/inicio">Início</Link>
        <Link className="admin-sidebar__link" to="/admin">Visão geral</Link>
        <Link className="admin-sidebar__link" to="/admin#appointments">Agendamentos</Link>
        <Link className="admin-sidebar__link" to="/">Calendário</Link>
        <Link className="admin-sidebar__link" to="/admin/configuracoes" aria-current="page">Configurações</Link>
        <Link className="admin-sidebar__link" to="/admin/blog">Gerenciar blog</Link>
      </AppSidebar>

      <div className="admin-dashboard admin-settings">
        <AppHeader title="Configurações">
          <button type="button" onClick={() => logout()}>Sair</button>
        </AppHeader>
        <p>Gerencie serviços, valores por placa e dias sem atendimento.</p>
        {errorMessage && <p role="alert">{errorMessage}</p>}
        {successMessage && <p role="status">{successMessage}</p>}
        {loading ? (
          <p aria-live="polite">Carregando configurações...</p>
        ) : (
          <>
            <section className="admin-settings__section" aria-labelledby="settings-services-heading">
              <h2 id="settings-services-heading">Serviços</h2>
              <form className="admin-settings__form" onSubmit={handleServiceSubmit}>
                <h3>{editingServiceId ? 'Editar serviço' : 'Adicionar serviço'}</h3>
                <label>
                  Nome
                  <input
                    value={serviceForm.title}
                    onChange={(event) => setServiceForm({ ...serviceForm, title: event.target.value })}
                    minLength="3"
                    maxLength="120"
                    required
                  />
                </label>
                <label>
                  Descrição
                  <textarea
                    value={serviceForm.description}
                    onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })}
                    minLength="5"
                    required
                  />
                </label>
                <div className="admin-settings__fields">
                  <label>
                    Duração (minutos)
                    <input
                      type="number"
                      min="15"
                      step="1"
                      value={serviceForm.durationMinutes}
                      onChange={(event) => setServiceForm({ ...serviceForm, durationMinutes: event.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Preço base (R$)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={serviceForm.price}
                      onChange={(event) => setServiceForm({ ...serviceForm, price: event.target.value })}
                      required
                    />
                  </label>
                </div>
                <label className="admin-settings__checkbox">
                  <input
                    type="checkbox"
                    checked={serviceForm.requiresPanelCount}
                    disabled={serviceForm.panelPricingEnabled}
                    onChange={(event) => setServiceForm({ ...serviceForm, requiresPanelCount: event.target.checked })}
                  />
                  Solicitar número de placas neste serviço
                </label>
                {(serviceForm.panelPricingEnabled || serviceForm.title.toLocaleLowerCase('pt-BR').includes('limpeza')) && (
                  <>
                    <label className="admin-settings__checkbox">
                      <input
                        type="checkbox"
                        checked={serviceForm.panelPricingEnabled}
                        onChange={(event) => setServiceForm({
                          ...serviceForm,
                          panelPricingEnabled: event.target.checked,
                          requiresPanelCount: event.target.checked || serviceForm.requiresPanelCount,
                        })}
                      />
                      Calcular valor por placa (serviço de limpeza)
                    </label>
                    {serviceForm.panelPricingEnabled && (
                      <div className="admin-settings__fields admin-settings__rates">
                        <label>
                          Até 20 placas (R$/placa)
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={serviceForm.panelRates.upTo20}
                            onChange={(event) => setServiceForm({
                              ...serviceForm,
                              panelRates: { ...serviceForm.panelRates, upTo20: event.target.value },
                            })}
                            required
                          />
                        </label>
                        <label>
                          De 21 a 30 placas (R$/placa)
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={serviceForm.panelRates.from21To30}
                            onChange={(event) => setServiceForm({
                              ...serviceForm,
                              panelRates: { ...serviceForm.panelRates, from21To30: event.target.value },
                            })}
                            required
                          />
                        </label>
                        <label>
                          Acima de 30 placas (R$/placa)
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={serviceForm.panelRates.above30}
                            onChange={(event) => setServiceForm({
                              ...serviceForm,
                              panelRates: { ...serviceForm.panelRates, above30: event.target.value },
                            })}
                            required
                          />
                        </label>
                      </div>
                    )}
                  </>
                )}
                <label className="admin-settings__checkbox">
                  <input
                    type="checkbox"
                    checked={serviceForm.isActive}
                    onChange={(event) => setServiceForm({ ...serviceForm, isActive: event.target.checked })}
                  />
                  Serviço ativo para novos agendamentos
                </label>
                <div className="admin-settings__actions">
                  <button type="submit" disabled={saving}>
                    {saving ? 'Salvando...' : editingServiceId ? 'Salvar serviço' : 'Adicionar serviço'}
                  </button>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingServiceId(null);
                        setServiceForm(EMPTY_SERVICE);
                      }}
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>
              </form>

              <ul className="admin-settings__list" aria-label="Serviços cadastrados">
                {services.map((service) => (
                  <li key={service._id} className="admin-settings__item">
                    <div>
                      <strong>{service.title}</strong>
                      <p>{service.description}</p>
                      <small>
                        {service.durationMinutes} min · {service.price > 0 ? `R$ ${service.price}` : 'Preço sob avaliação'}
                        {!service.isActive && ' · Inativo'}
                      </small>
                    </div>
                    <div className="admin-settings__actions">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(service._id);
                          setServiceForm(toServiceForm(service));
                          clearMessages();
                        }}
                      >
                        Editar
                      </button>
                      <button type="button" onClick={() => handleServiceStatus(service)}>
                        {service.isActive ? 'Desativar' : 'Ativar'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="admin-settings__section" aria-labelledby="settings-calendar-heading">
              <h2 id="settings-calendar-heading">Feriados e dias indisponíveis</h2>
              <p>Os bloqueios se repetem todos os anos e podem valer para um serviço ou para todos.</p>
              <form className="admin-settings__form" onSubmit={handleBlockSubmit}>
                <h3>{editingBlockId ? 'Editar bloqueio anual' : 'Adicionar bloqueio anual'}</h3>
                <div className="admin-settings__fields">
                  <label>
                    Data (mês e dia se repetem anualmente)
                    <input
                      type="date"
                      value={blockForm.date}
                      onChange={(event) => setBlockForm({ ...blockForm, date: event.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Serviço
                    <select
                      value={blockForm.serviceId}
                      onChange={(event) => setBlockForm({ ...blockForm, serviceId: event.target.value })}
                    >
                      <option value="">Todos os serviços</option>
                      {services.map((service) => (
                        <option key={service._id} value={service._id}>
                          {service.title}{service.isActive ? '' : ' (inativo)'}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Motivo ou nome do feriado
                  <input
                    value={blockForm.reason}
                    onChange={(event) => setBlockForm({ ...blockForm, reason: event.target.value })}
                    minLength="2"
                    maxLength="120"
                    required
                  />
                </label>
                <div className="admin-settings__actions">
                  <button type="submit" disabled={saving}>
                    {saving ? 'Salvando...' : editingBlockId ? 'Salvar bloqueio' : 'Adicionar bloqueio'}
                  </button>
                  {editingBlockId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlockId(null);
                        setBlockForm(EMPTY_BLOCK);
                      }}
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>
              </form>

              {calendarBlocks.length === 0 ? (
                <p>Nenhum feriado ou dia indisponível cadastrado.</p>
              ) : (
                <ul className="admin-settings__list" aria-label="Feriados e dias indisponíveis cadastrados">
                  {calendarBlocks.map((block) => (
                    <li key={block._id} className="admin-settings__item">
                      <div>
                        <strong>{block.reason}</strong>
                        <p>{block.monthDay.slice(3)}/{block.monthDay.slice(0, 2)} · {serviceNameForBlock(block)}</p>
                      </div>
                      <div className="admin-settings__actions">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlockId(block._id);
                            setBlockForm({
                              date: block.date,
                              reason: block.reason,
                              serviceId: block.service?._id || '',
                            });
                            clearMessages();
                          }}
                        >
                          Editar
                        </button>
                        <button type="button" onClick={() => handleDeleteBlock(block)}>Remover</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
