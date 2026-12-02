import React, { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { person, legal, offers } from "./content/facts";

/**
 * Pages légales : /mentions-legales et /confidentialite
 * Elles sont pré-rendues en HTML (lisibles par Google et les assistants IA).
 * Leur contenu vient de src/content/facts.ts.
 */

const LegalLayout = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="min-h-screen bg-zinc-950 text-gray-300">
    <header className="border-b border-white/10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <a href="/" className="font-display font-bold text-white tracking-tight">
          MENDEL GBEKOU
        </a>
        <a href="/" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Retour au site
        </a>
      </div>
    </header>
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{title}</h1>
      <p className="text-sm text-gray-400 mb-10">Dernière mise à jour : {legal.lastUpdated}</p>
      <div className="space-y-8 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-3 [&_p+p]:mt-3 [&_ul+p]:mt-4 [&_a]:text-orange-400 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2">
        {children}
      </div>
    </main>
    <footer className="border-t border-white/10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap gap-6 text-sm text-gray-400">
        <a href="/mentions-legales" className="hover:text-white">Mentions légales</a>
        <a href="/conditions-generales-de-vente" className="hover:text-white">CGV</a>
        <a href="/confidentialite" className="hover:text-white">Confidentialité</a>
        <a href="/" className="hover:text-white">dseller.site</a>
      </div>
    </footer>
  </div>
);

export const MentionsLegales = () => (
  <LegalLayout title="Mentions légales">
    <section>
      <h2>Éditeur du site</h2>
      <p>
        <strong>{legal.editor.name}</strong>, {legal.editor.status}.
        {legal.editor.registration ? <> Immatriculation : {legal.editor.registration}.</> : null}
      </p>
      <p>
        Contact : <a href={`mailto:${person.email}`}>{person.email}</a> · Téléphone : {person.phoneDisplay}
      </p>
      <p>Directeur de la publication : {legal.editor.name}.</p>
    </section>
    <section>
      <h2>Hébergeur</h2>
      <p>
        {legal.host.name}, {legal.host.address}. Site : <a href={legal.host.url}>{legal.host.url}</a>
      </p>
    </section>
    <section>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, visuels et marques « The Dream Seller », « L'Audit Dream Seller », « La Méthode Dream Seller » et
        « L'Architecture du Rêve » sont la propriété de {legal.editor.name}. Toute reproduction sans autorisation est interdite.
      </p>
    </section>
    <section>
      <h2>Données personnelles</h2>
      <p>
        Voir la <a href="/confidentialite">politique de confidentialité et de cookies</a>.
      </p>
    </section>
  </LegalLayout>
);

export const Confidentialite = () => (
  <LegalLayout title="Politique de confidentialité et cookies">
    <section>
      <h2>Responsable du traitement</h2>
      <p>
        {legal.editor.name}, {legal.editor.status}. Contact : <a href={`mailto:${person.email}`}>{person.email}</a>.
      </p>
    </section>
    <section>
      <h2>Données collectées et pourquoi</h2>
      <ul>
        <li>
          <strong>Formulaire « proposition sur-mesure »</strong> : nom, e-mail, téléphone (facultatif), lien de profil ou de site,
          description de votre besoin et budget indicatif. Ces données sont reçues via Netlify (hébergeur du site) et servent à
          vous répondre.
        </li>
        <li>
          <strong>Assistante virtuelle Iris</strong> : le prénom, l'activité et les messages que vous saisissez. Pour générer ses
          réponses, Iris transmet vos messages libres à Google (service Gemini). Sur l'offre gratuite de Gemini, Google peut
          utiliser ces messages pour améliorer ses produits. L'historique de la conversation est conservé uniquement dans votre
          navigateur ; le bouton « Effacer » d'Iris le supprime. Merci de ne pas y saisir d'informations sensibles.
        </li>
        <li>
          <strong>Demande de recontact via Iris</strong> : uniquement si vous cochez la case d'accord, votre prénom, votre
          e-mail ou numéro WhatsApp, votre activité, votre besoin, le délai et le budget que vous indiquez (facultatifs) et le
          résumé de la conversation sont transmis à Mendel (via Netlify) pour qu'il vous recontacte. Un indicateur de priorité
          (chaud, tiède ou froid) est calculé à partir de ces réponses pour l'aider à organiser ses rappels ; il n'entraîne
          aucune décision automatique.
        </li>
        <li>
          <strong>Liste d'attente de la formation</strong> : votre prénom et votre e-mail, pour vous prévenir à l'ouverture.
        </li>
        <li>
          <strong>Services externes</strong> : la réservation et le paiement de l'audit passent par Chariow, les autres rendez-vous par Calendly, les
          candidatures par Tally, les échanges directs par WhatsApp (Meta). Ces services appliquent leur propre politique de confidentialité.
        </li>
        <li>
          <strong>Mesure d'audience</strong> : Google Analytics, uniquement si vous l'acceptez (voir ci-dessous).
        </li>
      </ul>
      <p>Vos données ne sont ni vendues ni cédées à des fins publicitaires.</p>
    </section>
    <section>
      <h2>Transferts hors de l'Union européenne</h2>
      <p>
        Certains prestataires (Netlify, Google, Chariow, Calendly, Tally, Meta) peuvent traiter des données en dehors de l'Union
        européenne, notamment aux États-Unis.
      </p>
    </section>
    <section>
      <h2>Durée de conservation</h2>
      <p>Le temps nécessaire au traitement de votre demande et au suivi de la relation commerciale.</p>
    </section>
    <section>
      <h2>Cookies et stockage dans le navigateur</h2>
      <p>
        Google Analytics n'est activé que si vous cliquez sur « Accepter » dans le bandeau. Sans accord, aucun cookie de mesure
        d'audience n'est déposé. Vous pouvez changer d'avis à tout moment avec le lien « Gérer les cookies » en bas de la page
        d'accueil.
      </p>
      <p>
        Le site enregistre aussi dans votre navigateur votre choix concernant les cookies et l'historique de votre conversation
        avec Iris. Ces informations ne servent qu'au fonctionnement du site.
      </p>
    </section>
    <section>
      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l'accès, la rectification ou la suppression de vos données, ou vous opposer à leur traitement, en
        écrivant à <a href={`mailto:${person.email}`}>{person.email}</a>. Si vous résidez dans l'Union européenne, vous pouvez
        aussi adresser une réclamation à l'autorité de protection des données de votre pays.
      </p>
    </section>
  </LegalLayout>
);

export const ConditionsGeneralesDeVente = () => {
  const audit = offers.find((o) => o.id === "audit")!;
  const consulting = offers.find((o) => o.id === "consulting")!;
  const formation = offers.find((o) => o.id === "formation")!;
  return (
    <LegalLayout title="Conditions générales de vente">
      <section>
        <h2>1. Objet</h2>
        <p>
          Les présentes conditions encadrent les prestations de conseil en social media marketing proposées par{" "}
          {legal.editor.name}, {legal.editor.status}, sur le site dseller.site. Elles s'adressent à des professionnels
          (indépendants, coachs, centres de formation, entrepreneurs) qui achètent pour leur activité. Toute commande vaut
          acceptation de ces conditions.
        </p>
      </section>
      <section>
        <h2>2. Prestations et prix</h2>
        <ul>
          <li>
            <strong>{audit.name.replace("™", "")}</strong> : {audit.priceLabel}. Une séance individuelle de 90 minutes en
            visioconférence et une feuille de route écrite sur 90 jours.
          </li>
          <li>
            <strong>{consulting.name.replace("™", "")}</strong> : {consulting.priceLabel.toLowerCase()}. 4 séances
            individuelles par mois, sur candidature, dans la limite de 5 nouveaux clients par mois. Le prix exact est indiqué
            dans la proposition écrite remise après l'appel de sélection.
          </li>
          <li>
            <strong>{formation.name.replace("™", "")}</strong> : pas encore en vente (ouverture prévue en février–mars 2027).
            Ses conditions seront publiées à l'ouverture.
          </li>
        </ul>
        <p>Les prix sont indiqués en euros.</p>
      </section>
      <section>
        <h2>3. Commande et paiement</h2>
        <p>
          L'audit est réservé et payé sur la page sécurisée Chariow indiquée sur le site : le client y choisit son
          créneau de 90 minutes et règle la prestation. Le consulting est
          payé selon les modalités précisées dans la proposition écrite. Les prestations se déroulent à distance (Google Meet ou
          Zoom).
        </p>
      </section>
      <section>
        <h2>4. Remboursement de l'audit</h2>
        <p>
          Si, dans les 24 heures qui suivent la séance et la remise de la feuille de route, le client signale par écrit (e-mail
          ou WhatsApp) que l'audit n'a pas répondu à sa préoccupation, le prix de l'audit lui est remboursé. Passé ce délai de
          24 heures sans réclamation, aucun remboursement n'est possible.
        </p>
      </section>
      <section>
        <h2>5. Déduction des 150 € de l'audit</h2>
        <p>
          Si le client s'engage dans le consulting ou dans la formation dans les 7 jours qui suivent la fin de l'audit, les
          150 € de l'audit sont déduits du prix de cette prestation. Passé ce délai, aucune déduction n'est appliquée.
        </p>
      </section>
      <section>
        <h2>6. Engagement du consulting</h2>
        <p>
          Un appel de sélection gratuit précède tout engagement : si les deux parties ne souhaitent pas travailler ensemble,
          rien n'est dû. Une fois accepté, le consulting est un engagement ferme de 3 mois consécutifs, qui ne peut pas être
          interrompu avant son terme, sauf accord écrit des deux parties.
        </p>
      </section>
      <section>
        <h2>7. Obligation de moyens</h2>
        <p>
          {legal.editor.name} s'engage à mettre en œuvre son savoir-faire avec sérieux. Les résultats (audience, demandes,
          ventes) dépendent aussi du client, de son offre et de son marché : aucun résultat chiffré n'est garanti.
        </p>
      </section>
      <section>
        <h2>8. Propriété des documents</h2>
        <p>
          Les documents remis (feuille de route, supports) sont destinés à l'usage du client pour sa propre activité. Ils ne
          peuvent pas être revendus ni diffusés publiquement sans accord.
        </p>
      </section>
      <section>
        <h2>9. Données personnelles et contact</h2>
        <p>
          Voir la <a href="/confidentialite">politique de confidentialité</a>. Pour toute question ou réclamation :{" "}
          <a href={`mailto:${person.email}`}>{person.email}</a> ou WhatsApp {person.phoneDisplay}. En cas de désaccord, les
          parties cherchent d'abord une solution amiable.
        </p>
      </section>
    </LegalLayout>
  );
};
