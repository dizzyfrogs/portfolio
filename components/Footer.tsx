import ContactLinks from "./ContactLinks";

export default function Footer() {
  return (
    <footer className="w-full max-w-4xl mx-auto px-5 md:px-8">
      <div className="py-8 border-t border-line flex flex-wrap justify-between gap-x-8 gap-y-2">
        <p className="text-muted">Suleiman Mejd, {new Date().getFullYear()}</p>
        <ContactLinks />
      </div>
    </footer>
  );
}
