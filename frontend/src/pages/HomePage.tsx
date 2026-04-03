import { Link } from 'react-router-dom';
import { Search, BookOpen, Shield, Users, ArrowRight, GraduationCap, CheckCircle, Star } from 'lucide-react';
import Navbar from '../components/Layout/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-80 h-80 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-20 w-60 h-60 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 text-sm font-medium">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              Plateforme officielle d'orientation universitaire au Gabon
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Votre avenir académique commence ici
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              Studysia centralise et simplifie vos démarches de pré-inscription universitaire.
              Trouvez la formation idéale, déposez votre dossier et suivez votre candidature en temps réel.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/formations" className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 px-6 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors text-lg">
                <Search className="w-5 h-5" />
                Explorer les formations
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur border border-white/20 px-6 py-3.5 rounded-xl font-semibold hover:bg-white/20 transition-colors text-lg">
                Créer un compte
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-700 py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
          {[
            { value: '50+', label: 'Formations disponibles' },
            { value: '10+', label: 'Établissements partenaires' },
            { value: '500+', label: 'Dossiers traités' },
            { value: '95%', label: 'Taux de satisfaction' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-blue-200 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Comment ça fonctionne ?</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Une plateforme conçue pour simplifier chaque étape de votre processus de candidature.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <Search className="w-7 h-7" />, title: 'Recherchez', desc: 'Consultez le catalogue de formations des établissements partenaires. Filtrez par domaine, niveau, ville.', color: 'bg-blue-100 text-blue-600', step: '01' },
              { icon: <BookOpen className="w-7 h-7" />, title: 'Candidatez', desc: 'Créez votre dossier de candidature en ligne, uploadez vos pièces justificatives et soumettez votre demande.', color: 'bg-emerald-100 text-emerald-600', step: '02' },
              { icon: <CheckCircle className="w-7 h-7" />, title: 'Suivez', desc: 'Recevez les décisions des établissements et communiquez directement avec eux via la messagerie intégrée.', color: 'bg-amber-100 text-amber-600', step: '03' },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 relative">
                <span className="absolute top-6 right-6 text-5xl font-black text-gray-100">{f.step}</span>
                <div className={`w-14 h-14 ${f.color} rounded-2xl flex items-center justify-center mb-5`}>
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For whom */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Une plateforme pour tous</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <GraduationCap className="w-8 h-8" />, title: 'Étudiants & Postulants', desc: 'Gérez vos candidatures, constituez votre CV académique et communiquez avec les établissements de votre choix.', color: 'from-blue-600 to-blue-500', link: '/register', cta: "Je m'inscris" },
              { icon: <BookOpen className="w-8 h-8" />, title: 'Établissements', desc: 'Publiez vos formations, recevez et traitez les dossiers de candidature, communiquez avec les postulants.', color: 'from-emerald-600 to-emerald-500', link: '/register', cta: 'Rejoindre' },
              { icon: <Shield className="w-8 h-8" />, title: 'Administration', desc: 'Supervisez l\'ensemble du système, gérez les utilisateurs et assurez la traçabilité des opérations.', color: 'from-purple-600 to-purple-500', link: '/login', cta: 'Accès admin' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`bg-gradient-to-r ${item.color} p-6 text-white`}>
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mb-4">{item.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                </div>
                <div className="p-6 bg-white">
                  <p className="text-gray-500 text-sm mb-5 leading-relaxed">{item.desc}</p>
                  <Link to={item.link} className="btn-primary text-sm w-full block text-center">
                    {item.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-900 text-white">
        <div className="max-w-3xl mx-auto text-center px-4">
          <GraduationCap className="w-16 h-16 mx-auto mb-6 text-blue-300" />
          <h2 className="text-3xl font-bold mb-4">Prêt à commencer votre parcours ?</h2>
          <p className="text-blue-200 mb-8">Rejoignez des centaines d'étudiants qui font confiance à Studysia pour leurs démarches d'inscription universitaire.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary bg-white text-primary-700 hover:bg-blue-50 text-lg px-8 py-3">
              Créer un compte gratuit
            </Link>
            <Link to="/formations" className="btn-secondary border-white text-white hover:bg-white/10 text-lg px-8 py-3">
              Voir les formations
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            Studysia
          </div>
          <p className="text-sm">© 2025 Studysia. Plateforme d'orientation universitaire – Gabon</p>
          <div className="flex gap-6 text-sm">
            <Link to="/formations" className="hover:text-white transition-colors">Formations</Link>
            <Link to="/login" className="hover:text-white transition-colors">Connexion</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
