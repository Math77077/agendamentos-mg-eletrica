import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { AuthContext } from '../contexts/AuthContext';
import AppHeader from '../components/AppHeader';
import AppSidebar from '../components/AppSidebar';

const EMPTY_FORM = {
  title: '',
  excerpt: '',
  content: '',
  coverImageUrl: '',
  published: false,
};

const formatPostDate = (date) => new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
}).format(new Date(date));

export default function AdminBlog() {
  const { logout } = useContext(AuthContext);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/blog-posts/admin')
      .then((response) => {
        if (active) {
          setPosts(response.data);
        }
      })
      .catch((error) => {
        console.error('Erro ao carregar publicações do blog:', error);
        if (active) {
          setErrorMessage(error.response?.data?.message || 'Não foi possível carregar as publicações.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = editingId
        ? await api.put(`/blog-posts/${editingId}`, form)
        : await api.post('/blog-posts', form);

      setPosts((current) => {
        if (editingId) {
          return current.map((post) => (post._id === editingId ? response.data : post));
        }
        return [response.data, ...current];
      });
      setSuccessMessage(editingId ? 'Publicação atualizada.' : 'Publicação criada.');
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (error) {
      console.error('Erro ao salvar publicação:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível salvar a publicação.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (post) => {
    setEditingId(post._id);
    setForm({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      coverImageUrl: post.coverImageUrl || '',
      published: post.published,
    });
    setErrorMessage('');
    setSuccessMessage('');
    document.getElementById('blog-post-form')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Excluir a publicação "${post.title}"?`)) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.delete(`/blog-posts/${post._id}`);
      setPosts((current) => current.filter((item) => item._id !== post._id));
      if (editingId === post._id) {
        setForm(EMPTY_FORM);
        setEditingId(null);
      }
      setSuccessMessage('Publicação excluída.');
    } catch (error) {
      console.error('Erro ao excluir publicação:', error);
      setErrorMessage(error.response?.data?.message || 'Não foi possível excluir a publicação.');
    }
  };

  return (
    <main className={`page-shell page-shell--with-sidebar${sidebarExpanded ? '' : ' page-shell--with-sidebar-collapsed'}`}>
      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((expanded) => !expanded)}
      >
        <Link className="admin-sidebar__link" to="/inicio">Início</Link>
        <Link className="admin-sidebar__link" to="/admin#appointments">Agendamentos</Link>
        <Link className="admin-sidebar__link" to="/">Calendário</Link>
        <Link className="admin-sidebar__link" to="/admin/configuracoes">Configurações</Link>
        <Link className="admin-sidebar__link" to="/admin/blog" aria-current="page">Gerenciar blog</Link>
      </AppSidebar>

      <div className="admin-dashboard">
        <AppHeader title="Gerenciar blog">
          <button type="button" onClick={() => logout()}>Sair</button>
        </AppHeader>

        <p>Crie rascunhos ou publique artigos na página inicial.</p>

        <form id="blog-post-form" className="blog-admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Editar publicação' : 'Nova publicação'}</h2>
          <label>
            Título
            <input
              type="text"
              maxLength={120}
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              required
            />
          </label>
          <label>
            Resumo
            <textarea
              maxLength={240}
              rows={2}
              value={form.excerpt}
              onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
              required
            />
          </label>
          <label>
            Conteúdo
            <textarea
              rows={8}
              value={form.content}
              onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
              required
            />
          </label>
          <label>
            URL da imagem de capa (opcional)
            <input
              type="url"
              value={form.coverImageUrl}
              onChange={(event) => setForm((current) => ({ ...current, coverImageUrl: event.target.value }))}
            />
          </label>
          <label className="blog-admin-form__publish">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
            />
            Publicar no site
          </label>

          {errorMessage && <p role="alert">{errorMessage}</p>}
          {successMessage && <p role="status">{successMessage}</p>}

          <div className="blog-admin-form__actions">
            <button type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Criar publicação'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} disabled={submitting}>Cancelar edição</button>
            )}
          </div>
        </form>

        <section className="blog-admin-posts" aria-labelledby="blog-admin-posts-title">
          <h2 id="blog-admin-posts-title">Publicações</h2>
          {loading ? (
            <p aria-live="polite">Carregando publicações...</p>
          ) : posts.length === 0 ? (
            <p>Nenhuma publicação cadastrada.</p>
          ) : (
            <ul className="blog-admin-posts__list">
              {posts.map((post) => (
                <li className="blog-admin-post" key={post._id}>
                  <div>
                    <div className="blog-admin-post__meta">
                      <span className={post.published ? 'blog-post-status blog-post-status--published' : 'blog-post-status'}>
                        {post.published ? 'Publicado' : 'Rascunho'}
                      </span>
                      {post.createdAt && <time dateTime={post.createdAt}>{formatPostDate(post.createdAt)}</time>}
                    </div>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                  </div>
                  <div className="blog-admin-post__actions">
                    <button type="button" onClick={() => handleEdit(post)}>Editar</button>
                    <button type="button" onClick={() => handleDelete(post)}>Excluir</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
