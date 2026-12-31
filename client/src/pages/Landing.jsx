import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import AppHeader from '../components/AppHeader';
import AppSidebar from '../components/AppSidebar';
import featuredProject from '../assets/MG-principal.JPG';
import teamInstallation from '../assets/MG-equipe.png';
import roofInstallation from '../assets/MG-instalacao.jpg';
import inverterInstallation from '../assets/MG-inversorc.jpg';
import tileRoofInstallation from '../assets/MG-telha-barro.jpg';
import solarPlant from '../assets/MG-usina.png';
import metalRoofInstallation from '../assets/MG-telhaba.jpg';
import fiberCementInstallation from '../assets/MG-telhado-barro.jpg';
import inverterAuxsol from '../assets/inversor-auxsol.jpeg';
import inverterDeyeSaba from '../assets/inversor-deye-saba.jpeg';
import inverterDeye from '../assets/inversor-deye.jpeg';
import inverterGrow from '../assets/inversor-grow.jpg';
import inverterGrowattBomIntento from '../assets/inversor-growatt-bom-intento.jpeg';
import inverterGrowatt from '../assets/inversor-growatt.jpeg';
import storeInstallation from '../assets/MG-loja.jpg';
import electricalMaterials from '../assets/MG-materiais.jpg';
import groundInstallation from '../assets/MG-solo.jpg';
import inverterGrowInstallation from '../assets/MG-inversorg.jpg';
import inverterStringInstallation from '../assets/MG-inversors.jpg';
import tileRoof from '../assets/MG-telha.jpg';
import roofSystem from '../assets/MG-telhado.jpg';
import solarProducts from '../assets/produtos-solar.jpg';
import fibrocementSystem from '../assets/sistema-fibrocimento.jpeg';
import sabaSystem from '../assets/sistema-saba.jpeg';
import bomIntentoPlantFront from '../assets/usina-bom-intento-frente.jpeg';
import bomIntentoPlant from '../assets/usina-bom-intento.jpeg';

const SERVICES = [
  {
    title: 'Projetos e instalações',
    description: 'Projetos elétricos e sistemas solares planejados para a sua realidade.',
  },
  {
    title: 'Manutenção',
    description: 'Manutenção corretiva e preventiva para sistemas elétricos e solares.',
  },
  {
    title: 'Limpeza de placas',
    description: 'Limpeza profissional para ajudar a manter a eficiência dos seus painéis.',
  },
  {
    title: 'Acompanhamento solar',
    description: 'Acompanhamento da geração e do funcionamento do seu sistema.',
  },
];

const WHATSAPP_URL = 'https://wa.me/5595991474287';
const TESTIMONIALS = [
  {
    quote: 'Atendimento cordial, pontual e de muito profissionalismo, serviço de excelente qualidade. Parabéns.',
    name: 'Francisco Filho',
    location: 'Boa Vista',
  },
  {
    quote: 'Foi o melhor orçamento da cidade e a montagem do sistema de placas e inversor foi rápida e com excelente qualidade. Estou muito satisfeito. Só tenho a agradecer e indico a todos.',
    name: 'Leomar Maier',
    location: 'Boa Vista',
  },
  {
    quote: 'Eficiência e qualidade! A garantia de um ótimo atendimento e a execução do serviço com profissionalismo e agilidade.',
    name: 'Guth Moura',
    location: 'Boa Vista',
  },
];

const GALLERY_ITEMS = [
  { title: 'Usina fotovoltaica', image: featuredProject, alt: 'Usina solar com fileiras de painéis fotovoltaicos' },
  { title: 'Instalação de painéis solares', image: roofInstallation, alt: 'Equipe instalando painéis solares em um telhado' },
  { title: 'Padrão MG Elétrica com inversor Growatt', image: inverterGrowInstallation, alt: 'Instalação de inversor Grow em sistema solar' },
  { title: 'Sistema fotovoltaico residencial', image: tileRoofInstallation, alt: 'Painéis solares instalados em telhado de telhas' },
  { title: 'Inversor e componentes de proteção', image: inverterInstallation, alt: 'Inversor e componentes de proteção de um sistema solar', objectPosition: 'center 70%' },
  { title: 'Instalação em telha de barro', image: metalRoofInstallation, alt: 'Painéis fotovoltaicos instalados em telhado metálico' },
  { title: 'Inversor Deye', image: inverterDeyeSaba, alt: 'Instalação de inversor Deye em residência', objectPosition: 'center 40%' },
  { title: 'Sistema solar em telhado', image: fiberCementInstallation, alt: 'Sistema fotovoltaico instalado em telhado residencial', objectPosition: 'center 75%' },
  { title: 'Inversor Auxsol', image: inverterAuxsol, alt: 'Inversor Auxsol instalado em sistema fotovoltaico', objectPosition: 'center 60%' },
  { title: 'Materiais solares na MG Elétrica', image: storeInstallation, alt: 'Materiais solares disponíveis na loja MG Elétrica' },
  { title: 'Inversor string e cabeamento', image: inverterStringInstallation, alt: 'Inversor e cabeamento de instalação fotovoltaica', objectPosition: 'center 75%' },
  { title: 'Usina solar', image: solarPlant, alt: 'Fileiras de painéis solares em uma usina' },
  { title: 'Instalação solar em telhado', image: tileRoof, alt: 'Painéis solares instalados em telhado' },
  { title: 'Sistema com inversor Growatt', image: inverterGrowatt, alt: 'Sistema fotovoltaico com inversor Growatt', objectPosition: 'center 60%' },
  { title: 'Sistema residencial', image: roofSystem, alt: 'Sistema solar instalado em telhado residencial', objectPosition: 'center 75%' },
  { title: 'Instalação solar com blocos de concreto', image: groundInstallation, alt: 'Estrutura de instalação fotovoltaica no solo', objectPosition: 'center 75%' },
  { title: 'Materiais elétricos e solares na MG Elétrica', image: electricalMaterials, alt: 'Materiais utilizados em instalações elétricas e solares' },
  { title: 'Inversor Deye', image: inverterDeye, alt: 'Inversor Deye instalado em sistema solar', objectPosition: 'center 60%' },
  { title: 'Produtos de energia solar na MG Elétrica', image: solarProducts, alt: 'Equipamentos e produtos para energia solar' },
  { title: 'Sistema em telhado de fibrocimento', image: fibrocementSystem, alt: 'Painéis solares instalados em telhado de fibrocimento', objectPosition: 'center 60%' },
  { title: 'Inversor Growatt', image: inverterGrow, alt: 'Inversor Grow instalado em sistema fotovoltaico' },
  { title: 'Sistema solar residencial', image: sabaSystem, alt: 'Instalação de sistema fotovoltaico em Saba' },
  { title: 'Inversor Growatt em Bom Intento', image: inverterGrowattBomIntento, alt: 'Inversor Growatt instalado em Bom Intento' },
  { title: 'Usina solar em Bom Intento', image: bomIntentoPlant, alt: 'Usina fotovoltaica instalada em Bom Intento' },
  { title: 'Vista frontal da usina de Bom Intento', image: bomIntentoPlantFront, alt: 'Vista frontal da usina solar de Bom Intento', objectPosition: 'center 65%' },
];

export default function Landing() {
  const { user, logout } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const galleryTrackRef = useRef(null);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const activeTestimonial = TESTIMONIALS[activeTestimonialIndex];

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setActiveTestimonialIndex((currentIndex) => (currentIndex + 1) % TESTIMONIALS.length);
    }, 7000);

    return () => window.clearTimeout(timeoutId);
  }, [activeTestimonialIndex]);

  const showPreviousTestimonial = () => {
    setActiveTestimonialIndex((currentIndex) =>
      (currentIndex - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const showNextTestimonial = () => {
    setActiveTestimonialIndex((currentIndex) => (currentIndex + 1) % TESTIMONIALS.length);
  };

  const scrollGallery = (direction) => {
    const galleryTrack = galleryTrackRef.current;
    const firstItem = galleryTrack?.firstElementChild;
    if (!galleryTrack || !firstItem) {
      return;
    }

    const gap = Number.parseFloat(window.getComputedStyle(galleryTrack).columnGap) || 0;
    galleryTrack.scrollBy({
      left: direction * (firstItem.getBoundingClientRect().width + gap),
      behavior: 'smooth',
    });
  };

  return (
    <main className={`page-shell page-shell--with-sidebar landing-page${sidebarExpanded ? '' : ' page-shell--with-sidebar-collapsed'}`}>
      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((expanded) => !expanded)}
      >
        <a className="admin-sidebar__link" href="#inicio" aria-current="page">Início</a>
        <a className="admin-sidebar__link" href="#sobre">Sobre</a>
        <a className="admin-sidebar__link" href="#servicos">Serviços</a>
        <a className="admin-sidebar__link" href="#galeria">Galeria</a>
        <a className="admin-sidebar__link" href="#contato">Contato</a>
        <Link className="admin-sidebar__link" to="/">Agendamentos</Link>
        {isAdmin && (
          <>
            <Link className="admin-sidebar__link" to="/admin">Painel administrativo</Link>
            <Link className="admin-sidebar__link" to="/admin/configuracoes">Configurações</Link>
            <Link className="admin-sidebar__link" to="/admin/blog">Gerenciar blog</Link>
          </>
        )}
      </AppSidebar>

      <div className="landing-content">
        <AppHeader>
          <Link className="landing-header__booking" to="/">Agendar atendimento</Link>
          {user
            ? <button type="button" onClick={() => logout()}>Sair</button>
            : <Link to="/login">Entrar</Link>}
        </AppHeader>

        <section id="inicio" className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero__copy">
            <p className="landing-eyebrow">Energia solar e soluções elétricas</p>
            <h1 id="landing-title">Projetos, instalações e manutenção de sistemas solares.</h1>
            <p>
              Fale com a MG Elétrica para tirar dúvidas, agendar uma visita ou solicitar um orçamento.
            </p>
            <div className="landing-hero__actions">
              <a className="landing-button" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                Fale pelo WhatsApp
              </a>
              <Link className="landing-button" to="/">Agendar serviço</Link>
            </div>
          </div>
          <div className="landing-hero__image">
            <img src={featuredProject} alt="Usina solar com fileiras de painéis fotovoltaicos instalada pela MG Elétrica" />
          </div>
        </section>

        <section id="sobre" className="landing-section landing-about">
          <div className="landing-about__layout">
            <img
              className="landing-about__image"
              src={teamInstallation}
              alt="Instaladores da MG Elétrica trabalhando na montagem de painéis solares"
              loading="lazy"
            />
            <div className="landing-about__copy">
              <p className="landing-eyebrow">Quem somos</p>
              <h2>Energia e atendimento em que você pode confiar</h2>
              <p>
                A MG Elétrica trabalha com energia solar e equipamentos elétricos,
                acompanhando cada projeto desde o planejamento até a instalação e manutenção.
              </p>
              <div className="landing-testimonial">
                <blockquote aria-live="polite" aria-atomic="true">
                  “{activeTestimonial.quote}”
                  <footer>
                    {activeTestimonial.name}
                    {activeTestimonial.location && <span> · {activeTestimonial.location}</span>}
                  </footer>
                </blockquote>
                <div
                  className="landing-testimonial__controls"
                  role="group"
                  aria-label="Navegação dos depoimentos"
                >
                  <button
                    className="landing-testimonial__arrow"
                    type="button"
                    aria-label="Depoimento anterior"
                    onClick={showPreviousTestimonial}
                  >
                    ‹
                  </button>
                  <button
                    className="landing-testimonial__arrow"
                    type="button"
                    aria-label="Próximo depoimento"
                    onClick={showNextTestimonial}
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="servicos" className="landing-section">
          <div className="landing-section__heading">
            <p className="landing-eyebrow">O que fazemos</p>
            <h2>Serviços de energia solar e elétrica</h2>
            <p>Conheça algumas das soluções que oferecemos.</p>
          </div>
          <div className="landing-services">
            {SERVICES.map((service) => (
              <article className="landing-service-card" key={service.title}>
                <span className="landing-service-card__icon" aria-hidden="true">✓</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="galeria" className="landing-section">
          <div className="landing-section__heading">
            <p className="landing-eyebrow">Projetos realizados</p>
            <h2>Conheça nosso trabalho</h2>
            <p>Alguns dos projetos e sistemas instalados pela nossa equipe.</p>
          </div>
          <div className="landing-gallery-carousel">
            <button
              className="landing-gallery__arrow"
              type="button"
              aria-label="Imagens anteriores da galeria"
              onClick={() => scrollGallery(-1)}
            >
              ‹
            </button>
            <div className="landing-gallery" ref={galleryTrackRef} aria-label="Galeria de instalações e equipamentos">
              {GALLERY_ITEMS.map((item) => (
                <div className="landing-gallery__item" key={item.title}>
                  <img
                    className="landing-gallery__image"
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                  />
                  <p>{item.title}</p>
                </div>
              ))}
            </div>
            <button
              className="landing-gallery__arrow"
              type="button"
              aria-label="Próximas imagens da galeria"
              onClick={() => scrollGallery(1)}
            >
              ›
            </button>
          </div>
        </section>

        <section id="contato" className="landing-contact">
          <div>
            <p className="landing-eyebrow">Vamos conversar?</p>
            <h2>Pronto para o seu próximo projeto?</h2>
            <p>Entre em contato ou consulte os horários disponíveis para agendamento.</p>
          </div>
          <div className="landing-contact__actions">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp</a>
            <Link to="/">Agendar atendimento</Link>
          </div>
        </section>

        <footer className="landing-footer">
          <div>
            <strong>MG Elétrica</strong>
            <p>Energia solar e equipamentos elétricos.</p>
          </div>
          <div>
            <strong>Localização</strong>
            <p>Rua José Aleixo, 2226 — Asa Branca, Boa Vista/RR</p>
          </div>
          <div>
            <strong>Contato</strong>
            <a href="tel:+5595991474287">+55 95 99147-4287</a>
            <a href="mailto:mgeletrica21@hotmail.com">mgeletrica21@hotmail.com</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
